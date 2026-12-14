import prettier from "eslint-config-prettier";
import solid from "eslint-plugin-solid/configs/v2";
import { defineConfig, globalIgnores } from "eslint/config";
import tseslint from "typescript-eslint";

export default defineConfig(
	globalIgnores(["dist", "public"]),
	tseslint.configs.recommended,
	solid,
	prettier,
);
