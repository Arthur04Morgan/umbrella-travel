import type { CollectionConfig } from 'payload'

import { createFolderField, createTagField } from 'payload'
import {
  revalidateTravelContentAfterChange,
  revalidateTravelContentAfterDelete,
} from '@/hooks/revalidateTravelContent'

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    read: () => true,
  },
  hooks: {
    afterChange: [revalidateTravelContentAfterChange],
    afterDelete: [revalidateTravelContentAfterDelete],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      required: true,
    },
    createFolderField({ relationTo: 'folders' }),
    createTagField({ relationTo: 'tags' }),
  ],
  upload: {
    modifyResponseHeaders: ({ headers }) => {
      headers.set('Cache-Control', 'public, max-age=3600, s-maxage=3600')
      return headers
    },
  },
}
