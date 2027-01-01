export default defineEventHandler(async event => {
  const {user,role} = await requireStaff(event)
  return {id:user.id,email:user.email,role}
})
