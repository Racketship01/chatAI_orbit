export const accounts = {
  google(subject: string, email: string) {
    const identity = `google:${subject}`
    return orbitDb().account.upsert({
      where: { identity },
      create: { identity, email },
      update: { email },
      select: { id: true, email: true },
    })
  },
  register(email: string, passwordHash: string) {
    return orbitDb().account.create({
      data: { identity: `password:${email}`, email, passwordHash },
      select: { id: true, email: true },
    })
  },
  password(email: string) {
    return orbitDb().account.findUnique({
      where: { identity: `password:${email}` },
      select: { id: true, email: true, passwordHash: true },
    })
  },
}
