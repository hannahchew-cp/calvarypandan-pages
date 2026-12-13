"use strict";

var myApp = angular.module("register", [
	"ngCookies", "ngResource", "ngSanitize", "ngRoute",
	"angular-lodash", "angular-toggle", "angular-momentjs",
	"formly", "ui.bootstrap", "monospaced.elastic"
]);

myApp.config(function ($httpProvider) {
	$httpProvider.defaults.useXDomain = true;
	delete $httpProvider.defaults.headers.common["X-Requested-With"];
});

myApp.config(function ($sceProvider) {
	if ($("#ie-ver").hasClass("ie8")) {
		$sceProvider.enabled(false);
	}
});

myApp.factory("_", function($window) {
	return $window._;
});

myApp.run(function ($rootScope, $location) {
	$rootScope._ = window._; //lodash
});
