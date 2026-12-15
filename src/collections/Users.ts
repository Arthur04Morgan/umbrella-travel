import type { CollectionConfig } from 'payload'
import { isStaffUser } from '@/access/staff'

export const Users: CollectionConfig = {
  slug: 'users',
  auth: {
    maxLoginAttempts: 5,
    lockTime: 10 * 60 * 1000,
    tokenExpiration: 8 * 60 * 60,
  },
  access: {
    create: () => false,
    delete: () => false,
    read: isStaffUser,
    update: () => false,
  },
  admin: {
    hidden: true,
    useAsTitle: 'email',
  },
  fields: [
    {
      name: 'name',
      type: 'text',
      required: true,
    },
    {
      name: 'roles',
      type: 'select',
      hasMany: true,
      options: [{ label: 'Staff', value: 'staff' }],
      defaultValue: ['staff'],
      required: true,
      saveToJWT: true,
    },
  ],
  versions: false,
}
