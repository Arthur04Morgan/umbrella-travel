import type { CollectionConfig } from 'payload'
import { isStaff } from '@/access/staff'
import {
  revalidateTravelContentAfterChange,
  revalidateTravelContentAfterDelete,
} from '@/hooks/revalidateTravelContent'

export const Ratings: CollectionConfig = {
  slug: 'ratings',
  access: {
    create: isStaff,
    delete: () => false,
    read: () => true,
    update: isStaff,
  },
  admin: {
    defaultColumns: ['labelUk', 'score', 'reviewCount'],
    group: 'Umbrella Travel',
    useAsTitle: 'labelUk',
  },
  orderable: true,
  hooks: {
    afterChange: [revalidateTravelContentAfterChange],
    afterDelete: [revalidateTravelContentAfterDelete],
  },
  fields: [
    {
      name: 'country',
      type: 'relationship',
      relationTo: 'countries',
      required: true,
      unique: true,
    },
    {
      name: 'labelUk',
      type: 'text',
      label: 'Country label (Ukrainian)',
      required: true,
    },
    {
      name: 'labelEn',
      type: 'text',
      label: 'Country label (English)',
      required: true,
    },
    {
      name: 'score',
      type: 'number',
      min: 1,
      max: 5,
      required: true,
    },
    {
      name: 'reviewCount',
      type: 'number',
      min: 0,
      required: true,
    },
  ],
  timestamps: true,
  versions: false,
}
