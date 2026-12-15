import type { CollectionConfig } from 'payload'
import { isStaff } from '@/access/staff'
import {
  revalidateTravelContentAfterChange,
  revalidateTravelContentAfterDelete,
} from '@/hooks/revalidateTravelContent'

export const DestinationCards: CollectionConfig = {
  slug: 'destination-cards',
  labels: {
    singular: 'Destination card',
    plural: 'Destination cards',
  },
  access: {
    create: isStaff,
    delete: () => false,
    read: () => true,
    update: isStaff,
  },
  admin: {
    defaultColumns: ['titleUk', 'country', 'active'],
    group: 'Umbrella Travel',
    useAsTitle: 'titleUk',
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
    },
    {
      name: 'titleUk',
      type: 'text',
      label: 'Title (Ukrainian)',
      required: true,
    },
    {
      name: 'titleEn',
      type: 'text',
      label: 'Title (English)',
      required: true,
    },
    {
      name: 'descriptionUk',
      type: 'textarea',
      label: 'Description (Ukrainian)',
    },
    {
      name: 'descriptionEn',
      type: 'textarea',
      label: 'Description (English)',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'active',
      type: 'checkbox',
      defaultValue: true,
      index: true,
      admin: {
        position: 'sidebar',
      },
    },
  ],
  timestamps: true,
  versions: false,
}
