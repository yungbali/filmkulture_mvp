// Mock for react-native/Libraries/NativeComponent/ViewConfigIgnore
// The real file uses Flow's `const T: {+[name: string]: true}` read-only
// object type syntax which the Hermes parser chokes on in Jest's transform.
module.exports = {
  ConditionallyIgnoredEventHandlers: (value) => value,
  DynamicallyInjectedByGestureHandler: (value) => value,
};
