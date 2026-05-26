const React = require('react')
const { View } = require('react-native')

function LinearGradient({ children, style, testID, ...rest }) {
  return React.createElement(View, { style, testID: testID || 'linear-gradient' }, children)
}

module.exports = { LinearGradient }
