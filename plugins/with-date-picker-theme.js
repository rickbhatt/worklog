/**
 * Gives the native Android date picker dialog (@react-native-community/datetimepicker)
 * the app's colours.
 *
 * The picker is the framework android.app.DatePickerDialog, so it must be themed
 * with a *framework* dialog theme. AppCompat dialog themes (which the library's own
 * plugin uses) draw a hard-coded white window background that only AppCompat's own
 * dialogs tint.
 *
 * It overrides only the accent and background, so text colours and the
 * disabled-date styling stay the platform's own. The accent is ink, not yellow:
 * the header text is white, which can't be read on yellow.
 */
const {
  AndroidConfig,
  withAndroidColors,
  withAndroidStyles,
} = require("expo/config-plugins");
const { COLORS } = require("../src/theme/colors");

const STYLE_NAME = "WorklogDatePickerDialog";
const WIDGET_STYLE_NAME = "WorklogDatePicker";

const PICKER_COLORS = {
  datePickerSurface: COLORS.surface,
  datePickerAccent: COLORS.ink,
};

const ITEMS = {
  "android:datePickerStyle": `@style/${WIDGET_STYLE_NAME}`,
  "android:colorAccent": "@color/datePickerAccent",
  "android:colorControlActivated": "@color/datePickerAccent",
  "android:colorBackground": "@color/datePickerSurface",
};

const assignColors = (xml) =>
  Object.entries(PICKER_COLORS).reduce(
    (acc, [name, value]) =>
      AndroidConfig.Colors.assignColorValue(acc, { name, value }),
    xml,
  );

const assignDialogStyle = (xml) => {
  // Drop any earlier copies so a changed parent takes effect.
  if (xml.resources.style) {
    xml.resources.style = xml.resources.style.filter(
      (s) => s.$.name !== STYLE_NAME && s.$.name !== WIDGET_STYLE_NAME,
    );
  }
  for (const [name, value] of Object.entries(ITEMS)) {
    xml = AndroidConfig.Styles.assignStylesValue(xml, {
      add: true,
      name,
      value,
      parent: {
        name: STYLE_NAME,
        parent: "android:Theme.Material.Light.Dialog",
      },
    });
  }
  return AndroidConfig.Styles.assignStylesValue(xml, {
    add: true,
    name: "android:headerBackground",
    value: "@color/datePickerAccent",
    parent: {
      name: WIDGET_STYLE_NAME,
      parent: "android:Widget.Material.Light.DatePicker",
    },
  });
};

const withDatePickerTheme = (config) => {
  config = withAndroidColors(config, (cfg) => {
    cfg.modResults = assignColors(cfg.modResults);
    return cfg;
  });

  return withAndroidStyles(config, (cfg) => {
    cfg.modResults = AndroidConfig.Styles.assignStylesValue(
      assignDialogStyle(cfg.modResults),
      {
        add: true,
        name: "android:datePickerDialogTheme",
        value: `@style/${STYLE_NAME}`,
        parent: AndroidConfig.Styles.getAppThemeGroup(),
      },
    );
    return cfg;
  });
};

module.exports = withDatePickerTheme;
