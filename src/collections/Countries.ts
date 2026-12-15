import type { CollectionConfig } from 'payload'
import { isStaff } from '@/access/staff'
import {
  revalidateTravelContentAfterChange,
  revalidateTravelContentAfterDelete,
} from '@/hooks/revalidateTravelContent'

export const Countries: CollectionConfig = {
  slug: 'countries',
  labels: {
    singular: 'Country',
    plural: 'Countries',
  },
  access: {
    create: isStaff,
    delete: () => false,
    read: () => true,
    update: isStaff,
  },
  admin: {
    defaultColumns: ['nameUk', 'nameEn', 'region', 'featured'],
    group: 'Umbrella Travel',
    listSearchableFields: ['nameUk', 'nameEn', 'slug'],
    useAsTitle: 'nameUk',
  },
  orderable: true,
  hooks: {
    afterChange: [revalidateTravelContentAfterChange],
    afterDelete: [revalidateTravelContentAfterDelete],
  },
  fields: [
    {
      name: 'nameUk',
      type: 'text',
      label: 'Name (Ukrainian)',
      required: true,
      index: true,
    },
    {
      name: 'nameEn',
      type: 'text',
      label: 'Name (English)',
      required: true,
      index: true,
    },
    {
      name: 'slug',
      type: 'slug',
      useAsSlug: 'nameEn',
    },
    {
      name: 'region',
      type: 'select',
      required: true,
      index: true,
      options: [
        { label: 'Європа / Europe', value: 'europe' },
        { label: 'Азія / Asia', value: 'asia' },
        { label: 'Африка / Africa', value: 'africa' },
        { label: 'Північна Америка / North America', value: 'north-america' },
        { label: 'Південна Америка / South America', value: 'south-america' },
        { label: 'Австралія / Australia', value: 'australia' },
      ],
      admin: {
        position: 'sidebar',
      },
    },
    {
      name: 'summaryUk',
      type: 'textarea',
      label: 'Card text (Ukrainian)',
    },
    {
      name: 'summaryEn',
      type: 'textarea',
      label: 'Card text (English)',
    },
    {
      name: 'image',
      type: 'upload',
      relationTo: 'media',
    },
    {
      name: 'featured',
      type: 'checkbox',
      defaultValue: false,
      index: true,
      admin: {
        position: 'sidebar',
      },
    },
  ],
  timestamps: true,
  versions: false,
}
