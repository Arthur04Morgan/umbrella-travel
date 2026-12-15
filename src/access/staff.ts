import type { Access, FieldAccess } from 'payload'

export const isStaff: Access = ({ req }) =>
  req.user?.collection === 'users' && req.user.roles?.includes('staff')

export const isStaffField: FieldAccess = ({ req }) =>
  req.user?.collection === 'users' && req.user.roles?.includes('staff')

export const isStaffUser: Access = ({ req }) => {
  if (req.user?.collection !== 'users') return false

  return {
    id: {
      equals: req.user.id,
    },
  }
}
