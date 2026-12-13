"use strict";

var toggle = angular.module("angular-toggle", []);

toggle.directive("switchChange", function() {
	return {
		scope: {
			switchChange: "&"
		},
		compile: function() {
			return {
				post: function($scope, element) {
					$(element).bootstrapSwitch();
					return element.bind("switchChange", $scope.switchChange);
				}
			};
		}
	};
});

toggle.directive("toggle", function() {
	return {
		require: "ngModel",
		template: "<input type=\"checkbox\">",
		replace: true,
		scope: {
			action: "&",
			model: "=ngModel",
			isDisabled: "=",
			switchSize: "@",
			onColor: "@",
			offColor: "@",
			switchOnLabel: "@",
			switchOffLabel: "@",
			switchLabel: "@",
			switchIcon: "@",
			switchAnimate: "@"
		},
		link: function($scope, element, $attrs, $timeout) {
			$(element).bootstrapSwitch();
			$scope.$watch("isDisabled", function(newValue) {
				var active;
				active = newValue === true || newValue === "true" || !newValue;
				return $(element).prop("disabled", !active);
			});
			$scope.$watch("switchOnLabel", function(newValue) {
				return $(element).bootstrapSwitch("onText", newValue
					|| "<span class='glyphicon glyphicon-ok'></span>");
			});
			$scope.$watch("switchOffLabel", function(newValue) {
				return $(element).bootstrapSwitch("offText", newValue
					|| "<span class='glyphicon glyphicon-remove'></span>");
			});
			$scope.$watch("onColor", function(newValue) {
				return $(element).bootstrapSwitch("onColor", newValue || "primary");
			});
			$scope.$watch("offColor", function(newValue) {
				return $(element).bootstrapSwitch("offColor", newValue || "default");
			});
			$scope.$watch("switchAnimate", function(newValue) {
				return $(element).bootstrapSwitch("animate", newValue || "true");
			});
			$scope.$watch("switchSize", function(newValue) {
				return $(element).bootstrapSwitch("size", newValue || "");
			});
			$scope.$watch("switchLabel", function(newValue) {
				return $attrs.labelText = newValue;
			});
			$scope.$watch("switchIcon", function(newValue) {
				return $attrs.labelText = "<span class='glyphicon glyphicon-" + newValue + "'></span>";
			});
			$scope.$watch("model", function(newValue, oldValue) {
				$(element).bootstrapSwitch("state", newValue);
				return $scope.$parent.value = newValue;
			});
			$(element).on("switchChange", function(e, data) {
				return $scope.model = data.value;
			});
			return $scope.$on("$destroy", function() {
				return $(element).bootstrapSwitch("destroy");
			});
		}
	};
});
