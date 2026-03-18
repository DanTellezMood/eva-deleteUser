import { CognitoIdentityProviderClient, AdminDeleteUserCommand } from "@aws-sdk/client-cognito-identity-provider";
import dotenv from "dotenv";

dotenv.config();

const client = new CognitoIdentityProviderClient({
  region: process.env.AWS_REGION,
});

export const handler = async (event) => {
  try {
    const username = event.pathParameters.id;
    if (!username) {
      return {
        statusCode: 400,
        body: JSON.stringify({ message: "El nombre de usuario es requerido" }),
      };
    }

    // Crear comando para eliminar usuario en Cognito
    const deleteUserCmd = new AdminDeleteUserCommand({
      UserPoolId: process.env.COGNITO_USER_POOL_ID,
      Username: username,
    });

    await client.send(deleteUserCmd);

    return {
      statusCode: 200,
      body: JSON.stringify({
        message: `Usuario ${username} eliminado exitosamente`,
      }),
    };
  } catch (error) {
    console.error("Error deleting user:", error);

    if (error.name === "UserNotFoundException") {
      return {
        statusCode: 404,
        body: JSON.stringify({ message: "Usuario no encontrado" }),
      };
    }

    return {
      statusCode: 500,
      body: JSON.stringify({
        message: "Error al eliminar usuario",
        error: error.message,
      }),
    };
  }
};