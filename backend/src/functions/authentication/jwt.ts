import jwt from "jsonwebtoken";
import { jwtPayloadSchema } from "../../schemas/schemas.js";

const ISSUER = "task-board";

export interface JwtService {
  createToken(userId: string): string;
  verifyToken(token: string): string;
}

export function createJwtService(secret: string): JwtService {
  return {
    createToken(userId) {
      return jwt.sign(
        {}, //no custom payload
        secret, //server created key used to create the signature
        {
          //payload
          subject: userId, //Signs the user ID as the JWT sub claim.
          expiresIn: "1h",
          algorithm: "HS256", //Uses the HS256 algorithm.
          issuer: ISSUER,
        },
      );
    },

    verifyToken(token) {
      const decoded = jwt.verify(
        token,
        secret, //checks that the signature matches
        {
          algorithms: ["HS256"], // verify this is the used algorythm.
          // [] pinning makes the server ignore what the token claims about used algorythm.
          issuer: "task-board", //verify that the issuer is right
          //and that the token hasnt expired
        },
      );
      //{decoded{} holds the payload, which was decoded from the token
      return jwtPayloadSchema.parse(decoded).sub; // returns the userId if the token passed verification
    },
  };
}
