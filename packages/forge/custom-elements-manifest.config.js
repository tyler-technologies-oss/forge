import * as path from 'path';
import { customElementVsCodePlugin } from 'custom-element-vs-code-integration';
import { jsDocTagsPlugin } from '@wc-toolkit/jsdoc-tags';
import { getTsProgram, typeParserPlugin } from '@wc-toolkit/type-parser';

import forgeMemberDenyListPlugin from './plugins/cem/member-deny-list.mjs';
import forgePublicMemberPrivacyPlugin from './plugins/cem/public-member-privacy.mjs';
import forgeTypePathsPlugin from './plugins/cem/type-paths.mjs';
import forgeBranchNamePlugin from './plugins/cem/branch-name.mjs';
import forgeFilterIgnored from './plugins/cem/filter-ignored.mjs';
import forgeInferPropertyAccessTypePlugin from './plugins/cem/infer-property-access-type.mjs';
import forgeLiteralParsedTypesPlugin from './plugins/cem/literal-parsed-types.mjs';

export default {
  globs: ['src/lib/**/*.ts'],
  exclude: ['**/*.test.ts'],
  packagejson: false,
  overrideModuleCreation({ ts, globs }) {
    const program = getTsProgram(ts, globs, 'tsconfig.cem.json');
    return [...globs].sort().map(glob => program.getSourceFile(path.resolve(glob)));
  },
  plugins: [
    forgeBranchNamePlugin(),
    forgeFilterIgnored(),
    forgeMemberDenyListPlugin(),
    forgePublicMemberPrivacyPlugin(),
    forgeInferPropertyAccessTypePlugin(),
    forgeTypePathsPlugin(),
    typeParserPlugin(),
    forgeLiteralParsedTypesPlugin(),
    customElementVsCodePlugin({
      hideLogs: true,
      outdir: path.resolve('.'),
      typesSrc: 'parsedType'
    }),
    jsDocTagsPlugin({
      tags: {
        dependency: {
          mappedName: 'dependencies',
          isArray: true
        },
        globalconfig: {
          mappedName: 'globalConfigProperties',
          isArray: true
        },
        cssfilepath: {
          mappedName: 'cssFilePath'
        },
        cssclass: {
          mappedName: 'cssClasses',
          isArray: true
        },
        state: {
          mappedName: 'states',
          isArray: true
        },
        meta: {
          isArray: true
        },
        category: {},
        command: {
          mappedName: 'commands',
          isArray: true
        }
      }
    })
  ]
};
