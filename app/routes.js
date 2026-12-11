//
// For guidance on how to create routes see:
// https://prototype-kit.service.gov.uk/docs/create-routes
//

const govukPrototypeKit = require('govuk-prototype-kit')
const router = govukPrototypeKit.requests.setupRouter()

const radioButtonRedirect = require('radio-button-redirect')
router.use(radioButtonRedirect)

// Useful things

// Add your routes here

// GET URLs - useful for relative templates
router.use('/', (req, res, next) => {
  res.locals.currentURL = req.originalUrl;
  res.locals.prevURL = req.get('Referrer') ?? "";
  res.locals.uriFragments = res.locals.prevURL.split('/');
  res.locals.uriLastPart = res.locals.uriFragments.slice(-1)[0];
  
  req.folder = res.locals.uriFragments[1] ?? "";
  req.subfolder = res.locals.uriFragments[2] ?? "";

  next();
});

// LA record ideas: change regions group local authority lead
// Validates the name and email address (GOV.UK names and email address patterns),
// and shows an error if the details have not been changed
router.post('/la-2026/la-ideas/pages/edit-rgla', (req, res) => {
  const data = req.session.data
  const deleted = data.rglaAction === 'delete'
  const currentName = deleted ? '' : (data.rglaName ?? 'Catherine Ashworth')
  const currentEmail = deleted ? '' : (data.rglaEmail ?? 'catherine.ashworth@education.gov.uk')
  const newName = (data.newRglaName ?? '').trim()
  const newEmail = (data.newRglaEmail ?? '').trim()
  const errors = {}

  if (!newName) {
    errors.name = 'Enter a full name'
  }

  if (!newEmail) {
    errors.email = 'Enter an email address'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
    errors.email = 'Enter an email address in the correct format, like name@education.gov.uk'
  }

  if (!errors.name && !errors.email &&
      newName === currentName.trim() &&
      newEmail.toLowerCase() === currentEmail.trim().toLowerCase()) {
    errors.unchanged = 'Change the name or email address, or select cancel if you do not need to make a change'
  }

  if (Object.keys(errors).length) {
    data.rglaErrors = errors
    return res.redirect('/la-2026/la-ideas/pages/edit-rgla?error=true')
  }

  data.rglaErrors = {}
  data.rglaName = newName
  data.rglaEmail = newEmail
  data.rglaAction = 'save'
  res.redirect('/la-2026/la-ideas/pages/page-local-authorities-people?updated=rgla')
})

// TR commissioning form copy: change a trust regulation lead (one per region group)
// Same checks as the LA contact change flow: name, email format, and unchanged details
router.post('/finance-2026/tr-commissioning-form/pages/page-contacts-edit', (req, res) => {
  const data = req.session.data
  const slug = data.region
  const newName = (data.trlNewName ?? '').trim()
  const newEmail = (data.trlNewEmail ?? '').trim()
  const currentName = (data.trlCurrentName ?? '').trim()
  const currentEmail = (data.trlCurrentEmail ?? '').trim()
  const errors = {}

  if (!newName) {
    errors.name = 'Enter a full name'
  }

  if (!newEmail) {
    errors.email = 'Enter an email address'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
    errors.email = 'Enter an email address in the correct format, like name@education.gov.uk'
  }

  if (!errors.name && !errors.email &&
      newName === currentName &&
      newEmail.toLowerCase() === currentEmail.toLowerCase()) {
    errors.unchanged = 'Change the name or email address, or select cancel if you do not need to make a change'
  }

  if (Object.keys(errors).length) {
    data.trlErrors = errors
    return res.redirect('/finance-2026/tr-commissioning-form/pages/page-contacts-edit?region=' + encodeURIComponent(slug) + '&error=true')
  }

  data.trlErrors = {}
  data['trl_' + slug + '_deleted'] = 'false'
  data['trl_' + slug + '_name'] = newName
  data['trl_' + slug + '_email'] = newEmail
  res.redirect('/finance-2026/tr-commissioning-form/pages/page-contacts?updated=' + encodeURIComponent(slug))
})

// TR commissioning form copy: delete a trust regulation lead after confirmation
router.post('/finance-2026/tr-commissioning-form/pages/page-contacts-delete', (req, res) => {
  const data = req.session.data
  const slug = data.region
  data['trl_' + slug + '_deleted'] = 'true'
  res.redirect('/finance-2026/tr-commissioning-form/pages/page-contacts?deleted=' + encodeURIComponent(slug))
})

// TR commissioning form copy: change a contact in DfE (trust relationship manager or trust regulation lead)
router.post('/finance-2026/tr-commissioning-form/pages/page-contact-edit', (req, res) => {
  const data = req.session.data
  const key = data.role
  const newName = (data.contactNewName ?? '').trim()
  const newEmail = (data.contactNewEmail ?? '').trim()
  const currentName = (data.contactCurrentName ?? '').trim()
  const currentEmail = (data.contactCurrentEmail ?? '').trim()
  const errors = {}

  if (!newName) {
    errors.name = 'Enter a full name'
  }

  if (!newEmail) {
    errors.email = 'Enter an email address'
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail)) {
    errors.email = 'Enter an email address in the correct format, like name@education.gov.uk'
  }

  if (!errors.name && !errors.email &&
      newName === currentName &&
      newEmail.toLowerCase() === currentEmail.toLowerCase()) {
    errors.unchanged = 'Change the name or email address, or select cancel if you do not need to make a change'
  }

  if (Object.keys(errors).length) {
    data.contactErrors = errors
    return res.redirect('/finance-2026/tr-commissioning-form/pages/page-contact-edit?role=' + encodeURIComponent(key) + '&error=true')
  }

  data.contactErrors = {}
  data['contact_' + key + '_deleted'] = 'false'
  data['contact_' + key + '_name'] = newName
  data['contact_' + key + '_email'] = newEmail
  res.redirect('/finance-2026/tr-commissioning-form/pages/page-contacts?changed=' + encodeURIComponent(key))
})

// TR commissioning form copy: delete a contact in DfE after confirmation
router.post('/finance-2026/tr-commissioning-form/pages/page-contact-delete', (req, res) => {
  const data = req.session.data
  const key = data.role
  data['contact_' + key + '_deleted'] = 'true'
  res.redirect('/finance-2026/tr-commissioning-form/pages/page-contacts?removed=' + encodeURIComponent(key))
})
