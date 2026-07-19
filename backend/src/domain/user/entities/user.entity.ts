export interface UserEntity {
  id: string;
  email: string;
  passwordHash: string;
  fullname: string;
  createdAt: Date;
}
