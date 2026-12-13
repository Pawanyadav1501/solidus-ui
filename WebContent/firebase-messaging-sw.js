importScripts('https://www.gstatic.com/firebasejs/3.7.1/firebase-app.js');
importScripts('https://www.gstatic.com/firebasejs/3.7.1/firebase-messaging.js');

var config = {
	    apiKey: "AIzaSyAyqdh3TC1NJYm7YKEi1WG_rlr_b3_KT00",
	    authDomain: "ready-reckoner-a8b9a.firebaseapp.com",
	    databaseURL: "https://ready-reckoner-a8b9a.firebaseio.com",
	    projectId: "ready-reckoner-a8b9a",
	    storageBucket: "ready-reckoner-a8b9a.appspot.com",
	    messagingSenderId: "956724393868"
	  };
	  firebase.initializeApp(config);
	  
	  const messaging = firebase.messaging();
	  
	 /* messaging.setBackgroundMessageHandler(function (payload) {
		  console.log(payload);
		    var notificationTitle = 'Hello World';
		    var notificationOptions = {
		        body: 'Test push notification'
		    };
		    return self.registration.showNotification(notificationTitle,notificationOptions);

		});*/