import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/db';
import { getSessionFromRequest } from '@/lib/auth';
import { requireCoreAdmin, handleApiError } from '@/lib/rbac';
import { logAuditEvent } from '@/lib/audit';
import { z } from 'zod';

export const dynamic = 'force-dynamic';

const createFieldSchema = z.object({
  name: z.string().min(2).max(50).regex(/^[a-zA-Z0-9_]+$/, 'Field key name must contain only letters, numbers, and underscores'),
  label: z.string().min(2).max(100),
  type: z.enum(['text', 'number', 'select', 'textarea', 'tel']).default('text'),
  placeholder: z.string().optional().nullable(),
  options: z.string().optional().nullable(), // JSON array string
  required: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export async function GET(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const fields = await prisma.formField.findMany({
      orderBy: { order: 'asc' },
    });

    return NextResponse.json({ success: true, fields });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const body = await request.json();
    const validation = createFieldSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        { success: false, error: validation.error.errors[0]?.message || 'Invalid field configuration' },
        { status: 400 }
      );
    }

    const { name, label, type, placeholder, options, required, isActive } = validation.data;

    const existing = await prisma.formField.findUnique({
      where: { name },
    });

    if (existing) {
      return NextResponse.json(
        { success: false, error: `A form field with identifier "${name}" already exists.` },
        { status: 409 }
      );
    }

    const maxOrderField = await prisma.formField.findFirst({
      orderBy: { order: 'desc' },
    });
    const nextOrder = (maxOrderField?.order || 0) + 1;

    const field = await prisma.formField.create({
      data: {
        name,
        label,
        type,
        placeholder: placeholder || null,
        options: options || null,
        required,
        order: nextOrder,
        isActive,
        isDefault: false,
      },
    });

    await logAuditEvent({
      action: 'FORM_FIELD_CREATED',
      entityType: 'FORM_BUILDER',
      entityId: field.id,
      session,
      details: { name: field.name, label: field.label, type: field.type },
      request,
    });

    return NextResponse.json({ success: true, field }, { status: 201 });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function PATCH(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const body = await request.json();
    const { id, label, placeholder, options, required, isActive, order } = body;

    if (!id) {
      return NextResponse.json({ success: false, error: 'Field ID is required' }, { status: 400 });
    }

    const existing = await prisma.formField.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ success: false, error: 'Field not found' }, { status: 404 });
    }

    const updateData: any = {};
    if (label !== undefined) updateData.label = label.trim();
    if (placeholder !== undefined) updateData.placeholder = placeholder?.trim() || null;
    if (options !== undefined) updateData.options = options || null;
    if (required !== undefined) updateData.required = Boolean(required);
    if (isActive !== undefined) updateData.isActive = Boolean(isActive);
    if (order !== undefined) updateData.order = Number(order);

    const updated = await prisma.formField.update({
      where: { id },
      data: updateData,
    });

    await logAuditEvent({
      action: 'FORM_FIELD_UPDATED',
      entityType: 'FORM_BUILDER',
      entityId: id,
      session,
      details: body,
      request,
    });

    return NextResponse.json({ success: true, field: updated });
  } catch (error) {
    return handleApiError(error);
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const session = await getSessionFromRequest(request);
    requireCoreAdmin(session);

    const { searchParams } = new URL(request.url);
    const id = searchParams.get('id');

    if (!id) {
      return NextResponse.json({ success: false, error: 'Field ID is required' }, { status: 400 });
    }

    const field = await prisma.formField.findUnique({ where: { id } });
    if (!field) {
      return NextResponse.json({ success: false, error: 'Field not found' }, { status: 404 });
    }

    if (field.isDefault) {
      // Core default fields cannot be deleted; they can only be deactivated
      await prisma.formField.update({
        where: { id },
        data: { isActive: false },
      });
      return NextResponse.json({ success: true, message: 'Core field deactivated.' });
    }

    await prisma.formField.delete({ where: { id } });

    await logAuditEvent({
      action: 'FORM_FIELD_DELETED',
      entityType: 'FORM_BUILDER',
      entityId: id,
      session,
      details: { name: field.name },
      request,
    });

    return NextResponse.json({ success: true, message: 'Field deleted successfully' });
  } catch (error) {
    return handleApiError(error);
  }
}
