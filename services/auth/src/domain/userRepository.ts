import type { NewUser, User, UserCredentials } from "./user";

export interface UserRepository {
  emailExists(email: string): Promise<boolean>;
  create(user: NewUser): Promise<User>;
  findByEmail(email: string): Promise<UserCredentials | null>;
  findById(id: string): Promise<User | null>;
}
