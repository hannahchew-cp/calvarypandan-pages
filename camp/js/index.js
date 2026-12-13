var app = angular.module('formApp',[]);

//rates[isEarly][type][isMember]]
app.constant('rates',
  {0:{"1":[1030,705],
	    "2":[790,540],
	    "3":[760,520],
	    "kids":[360,245],
	    "extrabed":[155,105]},
	 1:{"1":[870,545],
	    "2":[665,415],
	    "3":[640,400],
	    "kids":[305,190],
	    "extrabed":[130,80]},
	 "coach2":75,
	 "coach1":40,
	 "extra2":133,
	 "extraB":35,
	 "extraC":15});
app.constant('actual',
  {"1":1085,
	 "2":830,
	 "3":800,
	 "kids":380,
	 "extrabed":160});


//!?!??! javascript month is 0-indexed
//check when creating new Date(yy,mm,dd)
//[isEarly] if < earlyDeadline
app.constant('DATES', {
                "earlyDeadline": new Date("2026-04-06"),
                "childDate": new Date("2022-06-15"),
                "adultDate": new Date("2013-06-15"),
                "coachDate": new Date("2024-06-15"),
                "passportExpiryString": "2026-12-15"
            });
			
app.constant('EARLYDATES',[ "2026-06-14 Sun",
							"2026-06-13 Sat",
							"2026-06-12 Fri",
							"2026-06-11 Thu"]);

app.run(function($templateCache,$http){
	$http.get("roomie.html",{cache:$templateCache});
	$http.get("room.html",{cache:$templateCache});
});



app.factory('Roomie',function(DATES) {
	function Roomie(){
	    this.id = "rmm";
	    this.dob = "";
	    this.age = "";
	    this.needCoachSeat = "";
	    this.member = "";
	    this.tway="Both";
			this.transpo="No";
	    this.expErr="*required";
	    this.expValid=false;
	    this.ppexp="ok";
	    this.congregation="English";
      this.toCampDate="12";
      this.fromCampDate="17";
	}

	Roomie.prototype = {
	    validDate: function(yy,mm,dd) {
		var d = new Date(yy,mm-1,dd);
		return d.getMonth()+1 == mm;
	    },
	    //this.age is used in a hidden required form field to keep form invalid
	    validDob: function() {
		if (this.dobYear != undefined &&
		    this.dobMonth != undefined &&
		    this.dobDay != undefined) {
		    this.dobValid = this.validDate(this.dobYear,this.dobMonth,this.dobDay) &&
				    (this.dobYear > 1900);
		    if (this.dobValid) {
			this.updateAge();
		    } else {
			this.age = '';
		    }
		}
	    },
	    updateAge: function() {
		var d = new Date(this.dobYear,this.dobMonth-1,this.dobDay);
		if (d > DATES.childDate) {
		    this.age = "I";
		} else if (d > DATES.adultDate) {
		    this.age = "C";
		} else {
		    this.age = "A";
		}
		
		if (d <= DATES.coachDate) {
		    this.needCoachSeat = true;
		} else {
		    this.needCoachSeat = false;
		}		
	    },
	    //this.ppexp is used in a hidden required form field to keep form invalid
	    validExp: function() {
    if (this.transpo == "No") {
      this.ppexp = "ok";
      return;
    }
    if (!(this.transpo == "No")) {
      this.ppexp = "";
    }
		if (this.bypasscheck) {
			this.ppexp="ok";
			return;
		}
		if (this.expYear != undefined &&
		    this.expMonth != undefined &&
		    this.expDay != undefined) {
		    if (this.validDate(this.expYear,this.expMonth,this.expDay)) {
			var expdate = new Date(this.expYear, this.expMonth-1, this.expDay);
			var mindate = new Date(this.passmin());
			if (expdate > mindate) {
			    this.expValid=true;
			    this.expErr="";
			} else {
			    this.expValid=false;
			    this.expErr="expiry after "+DATES.passportExpiryString+" required";
			}
		    } else {
			this.expValid=false;
			this.expErr="invalid date";
		    }
		} else {
		    this.expValid=false;
		}
		if (this.expValid) {
			this.ppexp="ok";
		} else {
			this.ppexp="";
		}
	    },
	    passok: function() {
		return this.ppexp || this.bypasscheck;
	    },
	    needcontact: function() {
		return this.isLeader && !this.email && !this.contact;
	    },
	    passmin: function() {
		if (this.bypasscheck) {
		    return "1900-01-01";
		} else {
		    return DATES.passportExpiryString;
		}
	    }
	    
	    
	};

	return (Roomie);
    });

app.factory('ExtraNight',function(EARLYDATES) {
	function ExtraNight(){
		this.id = "ex";
	}
	
	ExtraNight.prototype = {
		initialise: function(numday,numadult,numchild) {
			this.day = numday;
			this.adult = String(numadult);
			this.child = String(numchild);
			this.daylabel = EARLYDATES[numday];
		}
	}
	
	return(ExtraNight);
			
});
	
	
		
	
app.factory('Room',function(Roomie,rates,DATES,ExtraNight,actual) {
	function Room(){
	    this.id = "r";
	    this.roomies = [new Roomie()];
	    this.counts = {};
		this.extranights = [];
	}

	Room.prototype = {
	    getId: function() {
		return(this.id);
	    },
	    removeRoomie: function(i) {
		this.roomies.splice(i,1);
	    },
	    addRoomie: function() {
		this.roomies.push(new Roomie());
	    },
		addExtraNight: function() {
			var newnight = new ExtraNight();
			if (this.extranights.length) {
				var x = this.extranights[this.extranights.length - 1];
				newnight.initialise(x.day+1,x.adult,x.child);
				
			} else {
				if (this.counts.length) {
				newnight.initialise(0,Math.max(this.counts['AY']+this.counts['AN'],1),Math.max(this.counts['CY']+this.counts['CN'],0));
				} else {
					newnight.initialise(0,1,0);
				}
			}
			this.extranights.push(newnight);
		},
		removeExtraNight: function() {
			this.extranights.pop();
		},
	    updateCounts: function(x) {
		this.counts = {"AY":0,"AN":0,"CY":0,"CN":0,"IY":0,"IN":0,"Coach2":0,"Coach1":0};
		var acounts = 0;
		angular.forEach(this.roomies,function(roomie) {
			if (roomie.age=="A") {
				acounts += 1;
			}
			this.counts[roomie.age+roomie.member] += 1;
		  if (roomie.needCoachSeat) {
				if (roomie.transpo=="Both") {
			    this.counts["Coach2"] += 1;
				} else if (roomie.transpo=="ToKL") {
			    this.counts["Coach1"] += 1;
				} else if (roomie.transpo=="ToSG") {
					this.counts["Coach1"] += 1;
		    }
		  }
    },this);
		if (acounts == 0) {
		    this.configok = "Needs at least 1 adult.";
		}else if (acounts > 3) {
		    this.configok = "Too many adults (max 3).";
		} else if ((acounts==3) && (this.config == "T" || this.config == "K")) {
		    this.configok = "Too many adults - remove an adult or choose a configuration with an extra bed.";
		} else if (!this.config) {
		    this.configok = "";
		} else {
		    this.configok = "Config OK";
		}
		this.calcRoomRate();
	    },
	    calcRoomRate: function() {
		//var earlyDeadline = new Date("2016-04-10");
		var isEarly = 0;
		if (new Date() < DATES.earlyDeadline) {
		    isEarly = 1;
		}
		var out = [];
		var incomplete = 0;
		angular.forEach(['A','C','I','Y','N'],function(x) {
			if (x in this.counts) {
			    incomplete = 1;
			}
		    },this);
		if (incomplete || (this.configok != "Config OK")) {
		    this.fees = "";
		    this.roomcalc="";
		    this.sharing="Need more details...";
		} else {
		    var counts = this.counts;
		    var sharing = counts['AY']+counts['AN'];
		    var sharstr = {1:"Single",2:"Double",3:"Triple"};
		    var isMem = 0;
		    var num = 0;
		    var fee = 0;
		    var subTot = 0;
		    var subRate = 0;
		    
		    this.sharing=sharstr[sharing] + " sharing";
		    if (counts['AY']){
			isMem = 1;
			num = counts['AY'];
			subRate = rates[isEarly][sharing][isMem];
			subTot = num*subRate;
			out.push([num+" adult member x $"+subRate,"$"+subTot]);
			fee += subTot;
		    }
		    if (counts['AN']){
			isMem = 0;
			num = counts['AN'];
			subRate = rates[isEarly][sharing][isMem];
			subTot = num*subRate;
			out.push([num+" adult non-member x $"+subRate,"$"+subTot]);
			fee += subTot;
		    }
		    if (counts['CY']){
			isMem = 1;
			num = counts['CY'];
			subRate = rates[isEarly]['kids'][isMem];
			subTot = num*subRate;
			out.push([num+" child member x $"+subRate,"$"+subTot]);
			fee += subTot;
		    }
		    if (counts['CN']){
			isMem = 0;
			num = counts['CN'];
			subRate = rates[isEarly]['kids'][isMem];
			subTot = num*subRate;
			out.push([num+" child non-member x $"+subRate,"$"+subTot]);
			fee += subTot;
		    }
		    if (counts['IY']+counts['IN']){
			num = counts['IY']+counts['IN'];
			out.push([num+" infant (FOC)",""]);
		    }
		    if (sharing < 3 && (this.config =="TE" || this.config=="KE")) {
			isMem = 0;
			if (counts['CY'] || counts['AY'] || counts['IY']) {
			    isMem = 1;
			}
			num = 1;
			subRate = rates[isEarly]["extrabed"][isMem];
			subTot = num*subRate;
			out.push([num+" extra bed x $"+subRate,"$"+subTot]);
			fee += subTot;
		    }
		    if (counts['Coach2']){
			num = counts['Coach2'];
			subRate = rates['coach2'];
			subTot = num*subRate;
			out.push([num+" coach seat x $"+subRate,"$"+subTot]);
			fee += subTot;
		    }
		    if (counts['Coach1']){
			num = counts['Coach1'];
			subRate = rates['coach1'];
			subTot = num*subRate;
			out.push([num+" coach (one-way) x $"+subRate,"$"+subTot]);
			fee += subTot;
		    }
			

      var excounts = {'extra2':0, 'extraB':0, 'extraC':0};
			for (exn in this.extranights) {
				//subRate = rates['extra2'];
				//out.push(["1 extra night x $"+subRate,"$"+subRate]);
				//fee += subRate;
        excounts['extra2'] += 1;				

				exn = this.extranights[exn];
				//console.log(JSON.stringify(exn));
				
				if (exn.adult == "3") {
					//subRate = rates['extraB'];
					//out.push(["1 extra breakfast & bed x $"+subRate,"$"+subRate]);
					//fee += subRate;
          excounts['extraB'] += 1;					

					num = parseInt(exn.child);
					if (num) {
						//subRate = rates['extraC'];
						//subTot = num*subRate;
						//out.push([num+" extra breakfast only x $"+subRate,"$"+subRate]);
						//fee += subTot;
            excounts['extraC'] += num;	
					}
				} else {
					num = parseInt(exn.child);
					if (exn.adult == "1") {
							num -= 1;
					}
					if (exn.extrabed) {
						//subRate = rates['extraB'];
						//out.push(["1 extra breakfast & bed x $"+subRate,"$"+subRate]);
						//fee += subRate;
            excounts['extraB'] += 1
						
						num -= 1
						if (num > 0) {
						//subRate = rates['extraC'];
						//subTot = num*subRate;
						//out.push([num+" extra breakfast only x $"+subRate,"$"+subTot]);
						//fee += subTot;
              excounts['extraC'] += num
						}
					} else {
						
						if (num > 0) {
						//subRate = rates['extraC'];
						//subTot = num*subRate;
						//out.push([num+" extra breakfast only x $"+subRate,"$"+subTot]);
						//fee += subTot;
              excounts['extraC'] += num
						}
					}
				}
			}
      if (excounts['extra2'] > 0) {
        exn = 'extra2';
        subRate = rates[exn];
        num = excounts[exn];
        subTot = num*subRate;
        out.push([num+" extra nights x $"+subRate,"$"+subTot]);
        fee += subTot;
      }
      if (excounts['extraB'] > 0) {
        exn = 'extraB';
        subRate = rates[exn];
        num = excounts[exn];
        subTot = num*subRate;
        out.push([num+" extra breakfast & bed x $"+subRate,"$"+subTot]);
        fee += subTot;
      }
      if (excounts['extraC'] > 0) {
        exn = 'extraC';
        subRate = rates[exn];
        num = excounts[exn];
        subTot = num*subRate;
        out.push([num+" extra breakfast only x $"+subRate,"$"+subTot]);
        fee += subTot;
      }

		  this.fees = fee;
		  this.roomcalc=out;
		  return out;
		}
	    }
	};
	return (Room);
	});

app.factory('Basket',function(Room) {
	function Basket(){
	    this.rooms =[new Room()];
	}

	Basket.prototype = {
	    addRoom: function() {
		this.rooms.push(new Room());
	    },
	    removeRoom: function(i) {
		this.rooms.splice(i,1);
	    },
	    totalfees: function() {
		var f = 0;
		for (i=0;i < this.rooms.length;i++) {
		    if(this.rooms[i].fees){
			f += this.rooms[i].fees;
		    } else {
			f = "";
			break;
		    }
		}
		this.total = f;
	    }
	};

	return (Basket);
    });


app.controller("mycon",function($scope,$http,Basket) {
	$scope.master = {}
	$scope.basket = new Basket();
	$scope.roomConfigInvalid = function() {
	    var configInvalid = false;
	    angular.forEach($scope.basket.rooms,function(room) {
		    if (room.configok != "Config OK") {
			configInvalid = true;
		    }
		});
	    return configInvalid;
	};
	$scope.triedsubmission = false;
	$http.defaults.headers.post["Content-Type"] = "application/json; charset=UTF-8";
	$scope.submitF = function() {
	    $scope.submissionInProgress = true;
	    var data = angular.toJson($scope.basket);
	    var url="/register";
	    $http.post(url,data)
	    .success(function(data,status,headers,config){
		    $scope.yay = true;
		    $scope.triedsubmission = true;
		    $scope.formId = data["_id"];
		    $scope.submissionInProgress = false;
	    })
	    .error(function(data,status,headers,config){
		    $scope.yay = false;
		    $scope.triedsubmission = true;
		    $scope.errmsg = "Submit failed, please try again (click submit)!"
		    $scope.submissionInProgress = false;
	    });
	};
	
    });
	
	
app.directive('dateval', function() {
	var datePattern = /^(([0-2]?\d{1})|([3][0,1]{1}))\/[0,1]?\d{1}\/(([1]{1}[9]{1}[9]{1}\d{1})|([2-9]{1}\d{3}))$/;
	return {
	    require: 'ngModel',
		link: function (scope,element,attrs,ctrl) {
		ctrl.$validators.dateval = function(modelValue, viewValue) {
		    if (attrs['required']) {
			var d = viewValue.split("-").map(Number);
			var dd = new Date(viewValue);
			return (JSON.stringify(d) == JSON.stringify([dd.getFullYear(),dd.getMonth()+1,dd.getDate()]));
		    } else {
			return true;
		    }
		};
	    }
	};
    });


app.filter('agefilter',function() {
	return function(item) {
	    if (item=='') {
		return '';
	    } else {
		var ages = {'A':'Adult','C':'Child','I':'Infant'};
		return ages[item];
	    }
	}
    });

app.filter('isleader',function() {
	return function(item) {
	    if (item=="0") {
		return "Room Leader";
	    } else {
		return "Roommate "+item;
	    }
	}
    });
