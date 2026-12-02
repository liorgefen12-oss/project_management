// Loads backend/.env and expands ${VAR} references inside it.
// Variables already set in the real environment (e.g. by Docker Compose) win.
import dotenv from "dotenv";
import dotenvExpand from "dotenv-expand";

dotenvExpand.expand(dotenv.config());
//fills in ${VAR} references
