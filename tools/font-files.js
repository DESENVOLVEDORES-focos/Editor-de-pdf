'use strict';
const path = require('path');

module.exports = {
  dir: path.join(__dirname, '..', 'assets', 'fonts'),
  files: {
    J4: 'Jakarta-400.ttf',
    J6: 'Jakarta-600.ttf',
    J7: 'Jakarta-700.ttf',
    F6: 'Fraunces-600.ttf',
    F6I: 'Fraunces-600-Italic.ttf',
    F9: 'Fraunces-900.ttf',
    C6: 'Caveat-600.ttf',
  },
  pdfNames: {
    J4: 'PlusJakartaSans',
    J6: 'PlusJakartaSans-SemiBold',
    J7: 'PlusJakartaSans-Bold',
    F6: 'Fraunces-SemiBold',
    F6I: 'Fraunces-SemiBoldItalic',
    F9: 'Fraunces-Black',
    C6: 'Caveat-SemiBold',
  },
};
