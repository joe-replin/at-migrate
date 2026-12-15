// Legacy content stores an unset background style as null, where vanilla's v9.6.15 > v9.8.2
// migration only expects ''. It converts '' to its new defaults, leaves null alone, then fails
// its own check that every value is in the narrowed enum, and with it the whole course.
// Turning null into '' lets the migration set the defaults it would for an empty value.
// Upstream: the migration should treat null (and a missing value) like ''.
const STYLES = ['_backgroundRepeat', '_backgroundSize', '_backgroundPosition'];

function emptyNulls(styles) {
  if(!styles) return;
  STYLES.forEach(key => {
    if(styles[key] === null) styles[key] = '';
  });
}

export default {
  description: "Convert null _vanilla background styles to '', so its v9.8.2 migration sets its defaults",
  upstream: undefined,
  async mutateContent(content) {
    content.forEach(item => {
      emptyNulls(item._vanilla?._backgroundStyles);
      emptyNulls(item._vanilla?._pageHeader?._backgroundStyles);
    });
  }
};
