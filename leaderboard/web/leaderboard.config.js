// Settings of the online leaderboard. Empty = switched off: the game then never loads or contacts Firebase.
//
// To switch it on, paste the "firebaseConfig" of your web app here (Firebase console > Project settings > Your apps):
//
//   firebase: { apiKey: '...', authDomain: 'gutter-funk.firebaseapp.com', projectId: 'gutter-funk', appId: '...' },
//
// These values are public by design. They only say which project to talk to, every visitor can see them, and that is fine.
// What protects the scores is firestore.rules, on Google's side.
//
// NEVER put these here, or anywhere else in the game: a service account file, anything called "private_key", "adminsdk" or
// "secret", an access token, a password. This leaderboard does not need any of them. If somebody asks for one, something is wrong.
export const config = {
  firebase: {
    apiKey: 'AIzaSyCcs12XR5i3HHdP2nB__clYfd_a3AXX1QM',
    authDomain: 'gutter-funk.firebaseapp.com',
    projectId: 'gutter-funk',
    appId: '1:307715020287:web:a432802cbf42a462ba83ca'
  },
  appCheckSiteKey: '',                                  // optional, see the README
  gameUrl: 'https://remcoconsten.github.io/GutterFunk/' // the link in a shared score
};
