"use strict";

var myApp = angular.module("register");

myApp.controller("MainCtrl", function($scope, $http, $filter, $timeout, $rootScope) {
	$scope._ = _;
	$scope.isAfter = function(time) {
		return moment().isAfter(moment.unix(time));
	}
	$scope.loading = false;
	$scope.showSuccess = false; $scope.showAlert = false;
	$scope.submitted = false;
	$scope.submitForm = function() {
		$http.defaults.headers.post["Content-Type"]
			= "application/x-www-form-urlencoded; charset=UTF-8";

		var scrollTop = $(document).scrollTop();
		$("html,body").animate({scrollTop:0},"fast");
		$scope.loading = true;
		if (!window.location.origin) {
			window.location.origin = window.location.protocol+"//"
			+ window.location.hostname + (window.location.port ? ":"+window.location.port:"");
		}
		$scope.formData._ua = navigator.userAgent;
		$scope.formData._res = screen.width+"x"+screen.height;

		/*$("html,body").animate({scrollTop:scrollTop},"fast");
		console.log($scope.formData);
		$scope.loading = false;
		return false;*/

		return $http({method:"POST",url:"/submit",data:$.param($scope.formData),
			headers: {
				"Content-Type": "application/x-www-form-urlencoded; charset=UTF-8"
			}
		}).success(function(data, status, headers, config) {
			console.log("success:["+status+"] - ", JSON.stringify(data,null,3),
				headers, JSON.stringify(config,null,3));
			$scope.formId = data["_id"];
			$timeout(function() {
				$scope.loading = false;
				$scope.showWarning = _.has(data, "email_status") && data["email_status"] !== "ok";
				$scope.showAlert = false;
				if ($scope.showWarning) {
					$scope.showSuccess = false;
					$scope.submitted = false;
				} else {
					$scope.showSuccess = true;
					$scope.submitted = true;
					$scope.email = data["email"];
					$scope.$broadcast("static", {});
				}
			}, 1500);
		}).error(function(data, status, headers, config) {
			console.log("err:["+status+"] - ", JSON.stringify(data,null,3),
				headers, JSON.stringify(config,null,3));
			$scope.formId = data["_id"];
			$timeout(function() {
				$scope.loading = false;
				$scope.showSuccess = false;
				$scope.showAlert = true;
				$scope.submitted = false;
			}, 1500);
		});
	};

	$scope.toPrettyJSON = function(obj, tabWidth) {
		return JSON.stringify(angular.copy(obj), null, Number(tabWidth));
	};

	$scope.$watch("formFieldsStr", function(newValue) {
		try {
			$scope.formFields = $parse(newValue)({});
			return $scope.formFieldsError = false;
		} catch (err) {
			return $scope.formFieldsError = true;
		}
	});

	$http.get("/schema.json").success(function(data) {
		$scope.formFields = data;
	});

	$scope.formData = {};
	$scope.formFieldsStr = $scope.toPrettyJSON($scope.formFields, 3);
	$scope.formFieldsError = false;
});
