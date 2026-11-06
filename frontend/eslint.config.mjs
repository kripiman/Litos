// ESLint queda para las reglas que necesitan información de tipos y para las de accesibilidad que
// Biome no puede expresar; formato y el resto del lint sintáctico los resuelve Biome.
import { defineConfig } from 'eslint/config';
import tseslint from 'typescript-eslint';

export default defineConfig(
  {
    ignores: [
      'node_modules/**',
      '.expo/**',
      'dist/**',
      'web-build/**',
      'coverage/**',
      '*.config.*',
    ],
  },
  {
    files: ['**/*.ts', '**/*.tsx'],
    languageOptions: {
      parser: tseslint.parser,
      parserOptions: {
        projectService: true,
        tsconfigRootDir: import.meta.dirname,
      },
    },
    plugins: { '@typescript-eslint': tseslint.plugin },
    rules: {
      '@typescript-eslint/no-floating-promises': 'error',
      '@typescript-eslint/no-misused-promises': 'error',
      '@typescript-eslint/await-thenable': 'error',
      '@typescript-eslint/require-await': 'error',
      '@typescript-eslint/no-unnecessary-type-assertion': 'error',
      '@typescript-eslint/consistent-type-assertions': ['error', { assertionStyle: 'never' }],
      '@typescript-eslint/no-explicit-any': 'error',
      '@typescript-eslint/no-unsafe-assignment': 'error',
      '@typescript-eslint/no-unsafe-member-access': 'error',
      '@typescript-eslint/no-unsafe-call': 'error',
      '@typescript-eslint/no-unsafe-return': 'error',
      '@typescript-eslint/no-unsafe-argument': 'error',
      '@typescript-eslint/explicit-module-boundary-types': 'error',
      '@typescript-eslint/switch-exhaustiveness-check': [
        'error',
        { considerDefaultExhaustiveForUnions: true },
      ],
    },
  },
  {
    // Accesibilidad. El plugin de React Native no soporta ESLint 10, así que se usan selectores.
    files: ['src/**/*.tsx'],
    rules: {
      'no-restricted-syntax': [
        'error',
        {
          selector:
            "JSXOpeningElement[name.name='Pressable']:not(:has(JSXAttribute[name.name='accessibilityRole']))",
          message:
            'Todo Pressable declara accessibilityRole para que el lector de pantalla sepa qué es.',
        },
        {
          selector: "JSXAttribute[name.name='accessibilityLiveRegion']",
          message: 'accessibilityLiveRegion solo existe en Android: usa announce() de shared/a11y.',
        },
        {
          selector: "JSXAttribute[name.name='allowFontScaling'][value.expression.value=false]",
          message: 'El texto debe crecer con el tamaño de letra del sistema.',
        },
        {
          selector: "JSXAttribute[name.name='maxFontSizeMultiplier']",
          message: 'El texto debe crecer con el tamaño de letra del sistema.',
        },
        {
          selector: "JSXAttribute[name.name='aria-invalid']",
          message:
            'aria-invalid no tiene efecto en el teléfono: el error va en el nombre del campo.',
        },
      ],
    },
  },
);
