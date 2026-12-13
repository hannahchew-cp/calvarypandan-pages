"use strict";

var myApp = angular.module("register");

myApp.directive("icheck", function($timeout, $parse) {
	return {
		require: ["ngModel"],
		link: function($scope, element, $attrs, ctrls) {
			return $timeout(function() {
				$scope.$watch($attrs["ngModel"], function(newValue, _) {
					$scope.$parent.value = newValue;
					return $(element).iCheck("update");
				});

				// @ https://github.com/fronteed/icheck/issues/62
				$(element).iCheck({
					checkboxClass: "icheckbox_square-blue",
					radioClass: "iradio_square-blue"
				}).on("ifChanged", function(event) {
					var viewVal;
					if ($attrs["ngModel"]) {
						if ($(element).attr("type") === "checkbox") {
							viewVal = event.target.checked;
						} else if ($(element).attr("type") === "radio") {
							viewVal = $attrs["value"];
						}
						return $scope.$apply(function() {
							ctrls[0].$setViewValue(viewVal);
							ctrls[0].$render();
						});
					}
				});

				return $scope.$on("reqFieldClr", function(event, _) {
					return $scope[$attrs["ngModel"]] = false;
				});
			});
		}
	};
});

myApp.directive("numbersOnly", function() {
	return {
		require: "ngModel",
		link: function(scope, element, attrs, modelCtrl) {
			modelCtrl.$parsers.push(function(inputValue) {
				if (typeof inputValue === undefined) {
					return "";
				}
				var transformedInput = inputValue.replace(/[^0-9]/g, "");
				if (transformedInput !== inputValue) {
					modelCtrl.$setViewValue(transformedInput);
					modelCtrl.$render();
				}
				return transformedInput;
			});
		}
	};
});

myApp.directive("timeRemaining", function ($interval, $route, $window, dateFilter) {
	return function(scope, element, attrs) {
			var update = function() {
					element.text(moment.unix(attrs.timeRemaining).countdown().toString());
					if (attrs.redirectUrl && moment().isAfter(moment.unix(attrs.timeRemaining))) {
							$window.location.reload();
					}
			};
			var promise = $interval(update, 1000);
			element.bind("$destroy", function() {
					$interval.cancel(promise);
			});
			update();
	}
});
