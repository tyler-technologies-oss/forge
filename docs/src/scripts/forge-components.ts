// Forge components
import '@tylertech/forge/accordion';
import '@tylertech/forge/app-bar';
import '@tylertech/forge/app-launcher';
import '@tylertech/forge/app-launcher/app-launcher-link';
import '@tylertech/forge/app-layout';
import '@tylertech/forge/autocomplete';
import '@tylertech/forge/avatar';
import '@tylertech/forge/badge';
import '@tylertech/forge/banner';
import '@tylertech/forge/breadcrumb';
import '@tylertech/forge/bottom-sheet';
import '@tylertech/forge/busy-indicator';
import '@tylertech/forge/button';
import '@tylertech/forge/button-area';
import '@tylertech/forge/button-toggle';
import '@tylertech/forge/calendar';
import '@tylertech/forge/card';
import '@tylertech/forge/checkbox';
import '@tylertech/forge/chip-field';
import '@tylertech/forge/chips';
import '@tylertech/forge/circular-progress';
import '@tylertech/forge/color-picker';
import '@tylertech/forge/confirmation-dialog';
import '@tylertech/forge/count-card';
import '@tylertech/forge/date-picker';
import '@tylertech/forge/date-range-picker';
import '@tylertech/forge/dialog';
import '@tylertech/forge/divider';
import '@tylertech/forge/drawer';
import '@tylertech/forge/expansion-panel';
import '@tylertech/forge/file-picker';
import '@tylertech/forge/floating-action-button';
import '@tylertech/forge/footer';
import '@tylertech/forge/icon';
import '@tylertech/forge/icon-button';
import '@tylertech/forge/inline-message';
import '@tylertech/forge/kbd';
import '@tylertech/forge/key';
import '@tylertech/forge/keyboard-shortcut';
import '@tylertech/forge/label';
import '@tylertech/forge/label-value';
import '@tylertech/forge/landing-page-layout';
import '@tylertech/forge/linear-progress';
import '@tylertech/forge/list';
import '@tylertech/forge/listbox';
import '@tylertech/forge/menu';
import '@tylertech/forge/meter';
import '@tylertech/forge/multi-select-header';
import '@tylertech/forge/open-icon';
import '@tylertech/forge/option';
import '@tylertech/forge/page-state';
import '@tylertech/forge/paginator';
import '@tylertech/forge/popover';
import '@tylertech/forge/process-stepper';
import '@tylertech/forge/quantity-field';
import '@tylertech/forge/radio';
import '@tylertech/forge/responsive-toolbar';
import '@tylertech/forge/scaffold';
import '@tylertech/forge/secret';
import '@tylertech/forge/select';
import '@tylertech/forge/skeleton';
import '@tylertech/forge/skip-link';
import '@tylertech/forge/slider';
import '@tylertech/forge/split-button';
import '@tylertech/forge/split-view';
import '@tylertech/forge/stack';
import '@tylertech/forge/stepper';
import '@tylertech/forge/structured-card';
import '@tylertech/forge/switch';
import '@tylertech/forge/tabs';
import '@tylertech/forge/text-field';
import '@tylertech/forge/time-picker';
import '@tylertech/forge/timeline';
import '@tylertech/forge/timestamp';
import '@tylertech/forge/toast';
import '@tylertech/forge/toolbar';
import '@tylertech/forge/tooltip';
import '@tylertech/forge/tree';
import '@tylertech/forge/user-profile';
import '@tylertech/forge/view-switcher';

// Tyler Icons
import {
  tylIconAccessibility,
  tylIconAdd,
  tylIconAlert,
  tylIconApps,
  tylIconArrowBack,
  tylIconArrowForward,
  tylIconAttachMoney,
  tylIconBell,
  tylIconBorderStyle,
  tylIconBoxShadow,
  tylIconBrightness3,
  tylIconBrightness7,
  tylIconBug,
  tylIconCategory,
  tylIconCheck,
  tylIconCheckCircle,
  tylIconClockOutline,
  tylIconClear,
  tylIconClose,
  tylIconCloseCircle,
  tylIconCode,
  tylIconCodeTags,
  tylIconCogOutline,
  tylIconCompassOutline,
  tylIconContentCopy,
  tylIconCursorDefaultClick,
  tylIconDashboard,
  tylIconDateRange,
  tylIconDelete,
  tylIconDescription,
  tylIconDownload,
  tylIconDrafts,
  tylIconEmail,
  tylIconEmoticonOutline,
  tylIconError,
  tylIconFavorite,
  tylIconFavoriteBorder,
  tylIconFileDocument,
  tylIconFlag,
  tylIconFlask,
  tylIconFolder,
  tylIconFolderOutline,
  tylIconForgeLogo,
  tylIconFormatBold,
  tylIconFormatItalic,
  tylIconFormatLetterCase,
  tylIconFormatListBulleted,
  tylIconFormatSize,
  tylIconFormTextbox,
  tylIconFullscreen,
  tylIconGithub,
  tylIconHammerScrewdriver,
  tylIconHelp,
  tylIconHelpCircleOutline,
  tylIconHistory,
  tylIconHome,
  tylIconImageOutline,
  tylIconInbox,
  tylIconInfo,
  tylIconInfoOutline,
  tylIconInsertInvitation,
  tylIconLanguageCss3,
  tylIconLayersTripleOutline,
  tylIconLightbulbOutline,
  tylIconMail,
  tylIconMapMarkerPath,
  tylIconMcp,
  tylIconMenu,
  tylIconMessageAlertOutline,
  tylIconMonitor,
  tylIconMoreVert,
  tylIconMotionPlayOutline,
  tylIconNewspaperVariantOutline,
  tylIconNotifications,
  tylIconOpenInNew,
  tylIconPackage,
  tylIconPackageVariant,
  tylIconPalette,
  tylIconPaletteSwatchOutline,
  tylIconPaletteSwatchVariant,
  tylIconPeople,
  tylIconPerson,
  tylIconPhone,
  tylIconPound,
  tylIconPreview,
  tylIconPuzzleOutline,
  tylIconRefresh,
  tylIconRocket,
  tylIconRoundedCorner,
  tylIconRuler,
  tylIconSass,
  tylIconSearch,
  tylIconSend,
  tylIconSettings,
  tylIconShapePlusOutline,
  tylIconSmartphone,
  tylIconSpeed,
  tylIconStar,
  tylIconTableLarge,
  tylIconTablet,
  tylIconTailwind,
  tylIconTextShadow,
  tylIconToolbox,
  tylIconVariable,
  tylIconViewCarousel,
  tylIconViewDashboardOutline,
  tylIconViewGrid,
  tylIconViewList,
  tylIconViewQuilt,
  tylIconWarning,
  tylIconWidgets
} from '@tylertech/tyler-icons';
import { IconRegistry } from '@tylertech/forge/icon';

// Register icons
IconRegistry.define([
  tylIconAccessibility,
  tylIconAdd,
  tylIconAlert,
  tylIconApps,
  tylIconArrowBack,
  tylIconArrowForward,
  tylIconAttachMoney,
  tylIconBell,
  tylIconBorderStyle,
  tylIconBoxShadow,
  tylIconBrightness3,
  tylIconBrightness7,
  tylIconBug,
  tylIconCategory,
  tylIconCheck,
  tylIconCheckCircle,
  tylIconClockOutline,
  tylIconClear,
  tylIconClose,
  tylIconCloseCircle,
  tylIconCode,
  tylIconCodeTags,
  tylIconCogOutline,
  tylIconCompassOutline,
  tylIconContentCopy,
  tylIconCursorDefaultClick,
  tylIconDashboard,
  tylIconDateRange,
  tylIconDelete,
  tylIconDescription,
  tylIconDownload,
  tylIconDrafts,
  tylIconEmail,
  tylIconEmoticonOutline,
  tylIconError,
  tylIconFavorite,
  tylIconFavoriteBorder,
  tylIconFileDocument,
  tylIconFlag,
  tylIconFlask,
  tylIconFolder,
  tylIconFolderOutline,
  tylIconForgeLogo,
  tylIconFormatBold,
  tylIconFormatItalic,
  tylIconFormatLetterCase,
  tylIconFormatListBulleted,
  tylIconFormatSize,
  tylIconFormTextbox,
  tylIconFullscreen,
  tylIconGithub,
  tylIconHammerScrewdriver,
  tylIconHelp,
  tylIconHelpCircleOutline,
  tylIconHistory,
  tylIconHome,
  tylIconImageOutline,
  tylIconInbox,
  tylIconInfo,
  tylIconInfoOutline,
  tylIconInsertInvitation,
  tylIconLanguageCss3,
  tylIconLayersTripleOutline,
  tylIconLightbulbOutline,
  tylIconMail,
  tylIconMapMarkerPath,
  tylIconMcp,
  tylIconMenu,
  tylIconMessageAlertOutline,
  tylIconMonitor,
  tylIconMoreVert,
  tylIconMotionPlayOutline,
  tylIconNewspaperVariantOutline,
  tylIconNotifications,
  tylIconOpenInNew,
  tylIconPackage,
  tylIconPackageVariant,
  tylIconPalette,
  tylIconPaletteSwatchOutline,
  tylIconPaletteSwatchVariant,
  tylIconPeople,
  tylIconPerson,
  tylIconPhone,
  tylIconPound,
  tylIconPreview,
  tylIconPuzzleOutline,
  tylIconRefresh,
  tylIconRocket,
  tylIconRoundedCorner,
  tylIconRuler,
  tylIconSass,
  tylIconSearch,
  tylIconSend,
  tylIconSettings,
  tylIconShapePlusOutline,
  tylIconSmartphone,
  tylIconSpeed,
  tylIconStar,
  tylIconTableLarge,
  tylIconTablet,
  tylIconTailwind,
  tylIconTextShadow,
  tylIconToolbox,
  tylIconVariable,
  tylIconViewCarousel,
  tylIconViewDashboardOutline,
  tylIconViewGrid,
  tylIconViewList,
  tylIconViewQuilt,
  tylIconWarning,
  tylIconWidgets
]);

// The rich text editor bundles Tiptap, so it only loads on pages that render one.
const RICH_TEXT_SELECTOR = 'forge-rich-text-editor, forge-rich-text-renderer';

// Lab components live in @tylertech/forge-labs and load only on pages that render them.
const DATE_TIME_PICKER_SELECTOR = 'forge-date-time-picker';

document.addEventListener('astro:page-load', async () => {
  if (document.querySelector(RICH_TEXT_SELECTOR)) {
    await import('@tylertech/forge-rich-text-editor');
    await import('@tylertech/forge-rich-text-editor/features');
  }

  if (document.querySelector(DATE_TIME_PICKER_SELECTOR)) {
    const { defineDateTimePickerComponent } = await import('@tylertech/forge-labs/date-time-picker');
    defineDateTimePickerComponent();
  }
});
