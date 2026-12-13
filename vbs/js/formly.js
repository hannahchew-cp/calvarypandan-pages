"use strict";

var formly = angular.module("formly.render", []);

formly.directive("formlyField", function($http, $compile, $templateCache) {
	return {
		transclude: true,
		require: "^form",
		scope: {
			optionsData: "&options",
			index: "@",
			value: "=formValue",
			formName: "@"
		},
		link: function($scope, $element, $attrs, controller, form) {
			var fields_required = ["name","gender","lvl","email","contact","transport"];
			$scope.required = (fields_required.indexOf($scope.options.name) != -1);
			$scope.submitted = false;
			$scope.options.paddingTop = $scope.options.type !== "radio";

			var templateUrl = "template/input-"+$scope.options.type+".html";
			if (templateUrl) {
				$http.get(templateUrl, {
					cache: $templateCache
				}).success(function(data) {
					$element.html(data);
					return $compile($element.contents())($scope);
				});
			}

			if ($scope.options.name === "pickup_address"
			  || $scope.options.name === "pickup_postal_code") {
				$scope.$watch("value", function(newValue) {
					if (newValue) {
						$scope.$emit("up_pickup_address", {
							key: $scope.id, value: newValue
						});
					}
				});
			} else if ($scope.options.name === "dropoff_address"
						|| $scope.options.name === "dropoff_postal_code") {
				$scope.$on("down_dropoff_address", function(event, data) {
					var k = $scope.formName+"-"+$scope.options.name.replace(/dropoff/, "pickup");
					$scope.value = data[k];
					$scope.isReadonly = true;
				});
				$scope.$on("down_dropoff_address_clear", function(event, _) {
					$scope.value = undefined;
					$scope.isReadonly = false;
				});
				$scope.$on("down_pickup_address", function(event, data) {
					if (data["dropoff_address_same"][$scope.formName]) {
						var k = $scope.formName+"-"+$scope.options.name.replace(/dropoff/, "pickup");
						if (k === data.key) {
							$scope.value = data.value;
						}
					}
				});
			} else if ($scope.options.name === "dropoff_address_same") {
				$scope.$on("down_pickup_address", function(event, data) {
					$scope[data.key] = data.value;
				});
				$scope.$watch("value", function(newValue) {
					$scope.$emit("update_dropoff_address_same", {
						key: $scope.formName, value: newValue
					});
					if (newValue) {
						var d = {};
						var fields = ["pickup_address", "pickup_postal_code"];
						for (var _i = 0, _len = fields.length; _i < _len; _i++) {
							var k = fields[_i];
							d[$scope.formName+"-"+k] = $scope[$scope.formName+"-"+k];
						}
						$scope.$emit("up_dropoff_address", d);
					} else {
						$scope.$emit("up_dropoff_address_clear");
					}
				});
			}
		},
		controller: function($scope, $element, $attrs) {
			$scope.options = $scope.optionsData();
			if ($scope.options["default"]) {
				$scope.value = $scope.options["default"];
			}
			$scope.id = $scope.formName+"-"+$scope.options.name;
			$scope.$on("reqFieldVal", function(event, _) {
				if ($scope.options.type === "toggle") {
					event.targetScope.result[$scope.id] =
						($scope.value ? $scope.options.onLabel : $scope.options.offLabel);
				} else {
					event.targetScope.result[$scope.id] = $scope.value;
				}
			});
			$scope.$on("static", function(event, data) {
				$scope.submitted = true;
			});
		}
	};
});

formly.directive("formlyForm", function() {
	return {
		templateUrl: "template/formly-form.html",
		require: "form",
		scope: {
			submitted: "=",
			name: "@",
			fields: "=",
			options: "=",
			result: "="
		},
		controller: function($scope, $element, $attrs, $rootScope) {
			$scope.submitted = false;

			$scope.submitForm = function() {
				return $scope.$broadcast("reqFieldVal", {});
			};

			$scope["dropoff_address_same"] = {};
			$scope.$on("update_dropoff_address_same", function(event, data) {
				$scope["dropoff_address_same"][data.key] = data.value;
			});
			$scope.$on("up_pickup_address", function(event, data) {
				data["dropoff_address_same"] = $scope["dropoff_address_same"];
				$scope.$broadcast("down_pickup_address", data);
			});
			$scope.$on("up_dropoff_address", function(event, data) {
				$scope.$broadcast("down_dropoff_address", data);
			});
			$scope.$on("up_dropoff_address_clear", function(event, data) {
				$scope.$broadcast("down_dropoff_address_clear", {});
			});

			$scope.$on("static", function(event, data) {
				$scope.submitted = true;
			});
		}
	};
});

angular.module("formly", ["formly.render"]);
