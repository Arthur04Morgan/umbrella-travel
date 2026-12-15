import type { CollectionConfig } from 'payload'
import { isStaff, isStaffField } from '@/access/staff'
import {
  revalidateTravelContentAfterChange,
  revalidateTravelContentAfterDelete,
} from '@/hooks/revalidateTravelContent'

export const TravelerReviews: CollectionConfig = {
  slug: 'traveler-reviews',
  labels: {
    singular: 'Traveler review',
    plural: 'Traveler reviews',
  },
  access: {
    create: () => true,
    delete: () => false,
    read: ({ req }) => {
      if (req.user?.collection === 'users' && req.user.roles?.includes('staff')) {
        return true
      }

      return {
        approved: {
          equals: true,
        },
      }
    },
    update: isStaff,
  },
  admin: {
    defaultColumns: ['travelerName', 'country', 'rating', 'approved', 'createdAt'],
    group: 'Umbrella Travel',
    useAsTitle: 'travelerName',
  },
  hooks: {
    afterChange: [revalidateTravelContentAfterChange],
    afterDelete: [revalidateTravelContentAfterDelete],
  },
  fields: [
    {
      name: 'travelerName',
      type: 'text',
      required: true,
      maxLength: 100,
    },
    {
      name: 'country',
      type: 'relationship',
      relationTo: 'countries',
      required: true,
    },
    {
      name: 'rating',
      type: 'number',
      min: 1,
      max: 5,
      required: true,
    },
    {
      name: 'comment',
      type: 'textarea',
      minLength: 10,
      maxLength: 1200,
      required: true,
    },
    {
      name: 'approved',
      type: 'checkbox',
      defaultValue: false,
      access: {
        create: isStaffField,
        update: isStaffField,
      },
      admin: {
        position: 'sidebar',
      },
    },
  ],
  timestamps: true,
  versions: false,
}
