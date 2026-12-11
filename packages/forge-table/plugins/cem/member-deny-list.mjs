/**
 * This plugin removes the specified members from the manifest.
 */
export default function forgeMemberDenyListPlugin() {
  const GENERAL_MEMBER_DENY_LIST = [
    /^\[.*\]$/, // All Symbol members
    'initializedCallback',
    'formStateRestoreCallback',
    'formResetCallback',
    'formAssociatedCallback',
    'formDisabledCallback',
    'labelClickedCallback',
    'labelChangedCallback',
    'formAssociated',
    'form',
    'labels',
    'setFormValue',
    '_core',
    '_internals'
  ];

  const LIT_ELEMENT_MEMBER_DENY_LIST = [
    'styles',
    'properties',
    'requestUpdate',
    'createRenderRoot',
    'scheduleUpdate',
    'performUpdate',
    'shouldUpdate',
    'update',
    'render',
    'firstUpdated',
    'updated',
    'willUpdate'
  ];

  const HIDDEN_EVENT_NAMES = [
    'forge-data-table-grouping',
    'forge-data-table-row-pinning',
    'forge-data-table-column-order',
    'forge-data-table-column-rename',
    'EXPAND_EVENT',
    'ROW_PINNING_EVENT',
    'COLUMN_ORDER_EVENT'
  ];

  return {
    name: 'FORGE - MEMBER-DENYLIST',
    moduleLinkPhase({ moduleDoc }) {
      // All classes
      const classes = moduleDoc?.declarations?.filter(declaration => declaration.kind === 'class' || declaration.kind === 'mixin');
      classes?.forEach(klass => (klass.members = klass?.members?.filter(deny(GENERAL_MEMBER_DENY_LIST))));
      classes?.forEach(klass => {
        if (klass.events) {
          klass.events = klass.events.filter(event => !HIDDEN_EVENT_NAMES.includes(event.name));
        }
      });

      // LitElement classes
      const litElementClasses = classes?.filter(klass => klass.superclass?.name === 'LitElement' || klass.superclass?.name === 'BaseLitElement');
      litElementClasses?.forEach(klass => (klass.members = klass?.members?.filter(deny(LIT_ELEMENT_MEMBER_DENY_LIST))));
    }
  };
}

function deny(denyList) {
  return member =>
    member.name &&
    !denyList.some(pattern => {
      if (typeof pattern === 'string') {
        return member.name === pattern;
      } else if (pattern instanceof RegExp) {
        return pattern.test(member.name);
      }
      return false;
    });
}
