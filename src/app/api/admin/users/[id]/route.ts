import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest, hashPassword } from '@/lib/auth';
import { requireCoreAdmin, handleApiError } from '@/lib/rbac';
import { logAuditEvent } from '@/lib/audit';

export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const userId = params.id;
    const body = await request.json();

    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!targetUser) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    // Safety guard: Cannot deactivate or demote last active Core Admin
    if (targetUser.role === 'CORE_ADMIN' && (body.isActive === false || (body.role && body.role !== 'CORE_ADMIN'))) {
      const activeAdminCount = await prisma.user.count({
        where: { role: 'CORE_ADMIN', isActive: true },
      });
      if (activeAdminCount <= 1) {
        return NextResponse.json(
          { success: false, error: 'Cannot deactivate or change the role of the only active Core Administrator.' },
          { status: 400 }
        );
      }
    }

    const updateData: any = {};
    if (body.name !== undefined) updateData.name = body.name.trim();
    if (body.email !== undefined) updateData.email = body.email ? body.email.trim() : null;
    if (body.phone !== undefined) updateData.phone = body.phone ? body.phone.trim() : null;
    if (body.role !== undefined) updateData.role = body.role;
    if (body.clubId !== undefined) updateData.clubId = body.clubId || null;
    if (body.isActive !== undefined) updateData.isActive = Boolean(body.isActive);
    if (body.mustChangePassword !== undefined) updateData.mustChangePassword = Boolean(body.mustChangePassword);

    // Password reset if supplied
    if (body.newPassword) {
      if (body.newPassword.length < 8) {
        return NextResponse.json(
          { success: false, error: 'New password must be at least 8 characters' },
          { status: 400 }
        );
      }
      updateData.passwordHash = await hashPassword(body.newPassword);
      updateData.mustChangePassword = true;
      updateData.failedLoginAttempts = 0;
      updateData.lockoutUntil = null;
    }

    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        name: true,
        username: true,
        email: true,
        phone: true,
        role: true,
        clubId: true,
        isActive: true,
        mustChangePassword: true,
        club: {
          select: { id: true, name: true, code: true },
        },
      },
    });

    await logAuditEvent({
      action: body.newPassword ? 'USER_PASSWORD_RESET_BY_ADMIN' : 'USER_UPDATED',
      entityType: 'USER',
      entityId: userId,
      session,
      details: { username: targetUser.username, changes: body },
      request,
    });

    return NextResponse.json({ success: true, user: updatedUser });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const userId = params.id;

    const targetUser = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!targetUser) {
      return NextResponse.json({ success: false, error: 'User not found' }, { status: 404 });
    }

    if (targetUser.role === 'CORE_ADMIN') {
      const activeAdminCount = await prisma.user.count({
        where: { role: 'CORE_ADMIN' },
      });
      if (activeAdminCount <= 1) {
        return NextResponse.json(
          { success: false, error: 'Cannot delete the only Core Administrator account.' },
          { status: 400 }
        );
      }
    }

    await prisma.user.delete({
      where: { id: userId },
    });

    await logAuditEvent({
      action: 'USER_DELETED',
      entityType: 'USER',
      entityId: userId,
      session,
      details: { username: targetUser.username },
      request,
    });

    return NextResponse.json({ success: true, message: 'User deleted successfully' });
  } catch (error) {
    return handleApiError(error);
  }
}
