"use strict";

var myApp = angular.module("register");

myApp.config(function($routeProvider, $locationProvider) {
	$locationProvider.hashPrefix("!");
	var debug = false;
	$routeProvider.when(
		"/", {
			templateUrl: "partials/main.html",
			reloadOnSearch: false,
			resolve: {
				check: function ($q, $http, $route, $location) {
					var deferred = $q.defer();
					var partial = $route.current.$$route.templateUrl;
					var tmplUrl = $route.current.templateUrl;
				//	console.log(partial, tmplUrl);
				//	deferred.notify("redirect based on datetimestamp...");

					// if (moment().isAfter(moment.unix(1590335999))) {
					// 	$route.current.templateUrl = "partials/403.html";
					// }
				//	} else {
				//		if (debug) {
				//			$route.current.templateUrl = "partials/503.html";
				//		}
				//	}

				//	deferred.reject("error");
					deferred.resolve("done");
					return deferred.promise;
				}
			},
			controller: "MainCtrl"
	});
	if (debug) {
		$routeProvider.when(
			"/dev", {
				templateUrl: "partials/main.html",
				reloadOnSearch: false,
				controller: "MainCtrl"
			});
	}
	$routeProvider.otherwise({redirectTo: "/"});
});
