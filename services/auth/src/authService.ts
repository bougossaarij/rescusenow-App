import bcrypt from "bcryptjs";
import { randomBytes } from "node:crypto";
import {
  AmbulanceRegistrationAlreadyReviewedError,
  AmbulanceRegistrationNotFoundError,
  type AmbulanceRegistrationRequest,
  type AmbulanceRegistrationRepository,
  validateAmbulanceRegistrationId,
} from "./domain/ambulanceRegistration";
import {
  EmailAlreadyExistsError,
  InvalidCredentialsError,
  ValidationError,
  validateLoginInput,
  validateRegisterInput,
  type User,
  type UserRole,
} from "./domain/user";
import type { UserRepository } from "./domain/userRepository";
import { JwtService } from "./jwtService";

const BCRYPT_ROUNDS = 12;
const DUMMY_PASSWORD_HASH = bcrypt.hashSync(
  randomBytes(32).toString("base64url"),
  BCRYPT_ROUNDS
);

export interface RegisterResult {
  user: User;
  accessToken: string;
}

export class NotFoundError extends Error {}

export class AuthService {
  constructor(
    private readonly users: UserRepository,
    private readonly jwt: JwtService,
    private readonly ambulanceRegistrations: AmbulanceRegistrationRepository
  ) {}

  async register(input: unknown): Promise<RegisterResult> {
    const validInput = validateRegisterInput(input);
    await this.ensureEmailAvailable(validInput.email);

    const passwordHash = await bcrypt.hash(validInput.password, BCRYPT_ROUNDS);
    const user = await this.users.create({
      name: validInput.fullName,
      email: validInput.email,
      passwordHash,
      role: "CITIZEN",
    });

    return {
      user,
      accessToken: this.jwt.createAccessToken(user),
    };
  }

  async login(input: unknown): Promise<RegisterResult> {
    const validInput = validateLoginInput(input);
    const credentials = await this.users.findByEmail(validInput.email);
    const passwordMatches = await bcrypt.compare(
      validInput.password,
      credentials?.passwordHash ?? DUMMY_PASSWORD_HASH
    );

    if (!credentials || !credentials.user.isActive || !passwordMatches) {
      throw new InvalidCredentialsError("email ou mot de passe invalide");
    }

    return {
      user: credentials.user,
      accessToken: this.jwt.createAccessToken(credentials.user),
    };
  }

  async getProfile(userId: string): Promise<User> {
    const user = await this.users.findById(userId);
    if (!user || !user.isActive) {
      throw new NotFoundError("utilisateur introuvable");
    }
    return user;
  }

  async createUser(input: unknown, role: UserRole): Promise<User> {
    const validInput = validateRegisterInput(input);
    await this.ensureEmailAvailable(validInput.email);

    const passwordHash = await bcrypt.hash(validInput.password, BCRYPT_ROUNDS);
    return this.users.create({
      name: validInput.fullName,
      email: validInput.email,
      passwordHash,
      role,
    });
  }

  async requestAmbulanceRegistration(
    input: unknown
  ): Promise<AmbulanceRegistrationRequest> {
    const validInput = validateRegisterInput(input);
    await this.ensureEmailAvailable(validInput.email);
    const passwordHash = await bcrypt.hash(validInput.password, BCRYPT_ROUNDS);
    return this.ambulanceRegistrations.createPending({
      fullName: validInput.fullName,
      email: validInput.email,
      passwordHash,
    });
  }

  listAmbulanceRegistrationRequests() {
    return this.ambulanceRegistrations.listPending();
  }

  reviewAmbulanceRegistrationRequest(
    requestId: unknown,
    reviewerId: string,
    approve: boolean
  ) {
    return this.ambulanceRegistrations.review(
      validateAmbulanceRegistrationId(requestId),
      reviewerId,
      approve
    );
  }

  private async ensureEmailAvailable(email: string): Promise<void> {
    if (
      (await this.users.emailExists(email)) ||
      (await this.ambulanceRegistrations.pendingEmailExists(email))
    ) {
      throw new EmailAlreadyExistsError(
        "cette adresse email est déjà utilisée ou fait l'objet d'une demande"
      );
    }
  }
}

export {
  ValidationError,
  EmailAlreadyExistsError,
  InvalidCredentialsError,
  AmbulanceRegistrationAlreadyReviewedError,
  AmbulanceRegistrationNotFoundError,
};
