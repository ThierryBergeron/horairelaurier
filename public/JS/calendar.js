//Quebec's statutory holidays (CNESST), as {"month-day": name}, month from 0.
//Good Friday or Easter Monday is the employer's choice, so both are listed.
var quebecHolidays = function(year){
  //Easter Sunday, Gregorian calendar (Meeus/Jones/Butcher)
  var a = year % 19, b = Math.floor(year / 100), c = year % 100;
  var h = (19 * a + b - Math.floor(b / 4) - Math.floor((b - Math.floor((b + 8) / 25) + 1) / 3) + 15) % 30;
  var l = (32 + 2 * (b % 4) + 2 * Math.floor(c / 4) - h - c % 4) % 7;
  var m = Math.floor((a + 11 * h + 22 * l) / 451);
  var easter = h + l - 7 * m + 22; //day counted from March 1

  var days = {};
  var add = function(month, day, name){
    var date = new Date(year, month, day);
    days[date.getMonth() + '-' + date.getDate()] = name;
  };
  //first Monday on or after that day
  var monday = function(month, day){
    return day + (8 - new Date(year, month, day).getDay()) % 7;
  };
  add(0, 1, "Jour de l'An");
  add(2, easter - 2, "Vendredi saint");
  add(2, easter + 1, "Lundi de Pâques");
  add(4, monday(4, 18), "Journée nationale des patriotes"); //Monday before May 25
  add(5, 24, "Fête nationale du Québec");
  add(6, new Date(year, 6, 1).getDay() === 0 ? 2 : 1, "Fête du Canada");
  add(8, monday(8, 1), "Fête du Travail");
  add(9, monday(9, 8), "Action de grâces");
  add(11, 25, "Noël");
  return days;
};

var Calendar = {
  today: function(){
    return new Date();
  }(),
  monthArray: [],
  init: function(year, month, date){
    var self = this;
    self.month = month || self.today.getMonth();
    self.year = year || self.today.getFullYear();
  },
  //weeks since Sunday, December 31, 2017, where the 9-week rotation starts.
  //Counted without a break, so years with 53 weeks do not shift it.
  whatWeek: function(){
    var self = this;
    let firstDay = new Date (self.year, self.month, 1).getDay();
    let firstSunday = Date.UTC(self.year, self.month, 1 - firstDay);
    let weeks = Math.round((firstSunday - Date.UTC(2017, 11, 31)) / (7 * 86400000));
    return ((weeks % 9) + 9) % 9;
  },
  weekArray: [[2,6,4,8],[2,7,5,9],[3,7,1,5],[4,8,1,6],[4,9,2,6],[5,9,3,8],[1,5,3,7]],
    // 8A 9B 1C 2D 3E 4F 5G 6H 7I
    // dim N:(2,6)DH  D:(4,8)FA
    // lun N:(2,7)DI  D:(5,9)GB
    // mar N:(3,7)EI  D:(1,5)CG
    // mer N:(4,8)FA  D:(1,6)CH
    // jeu N:(4,9)FB  D:(2,6)DH
    // ven N:(5,9)GB  D:(3,8)EA
    // sam N:(1,5)CG  D:(3,7)EI

    // [day-->[nightTeam, dayTeam]]
  createCal: function(){
    var self = this;
    self.numberOfDays = new Date (self.year, self.month+1, 0).getDate();
    self.firstDay = new Date (self.year, self.month, 1).getDay();
    self.lastDayPrev = new Date (self.year, self.month, 0).getDate();
    self.monthArray = [];
    
    var lastDayPrev = self.lastDayPrev,
      nextDay = 1,
      day = 1,
      hasDays = true,
      i = 0;
    
    while (hasDays){
      self.monthArray[i]= [];
    
      for (let j = 0; j < 7; j++){
        self.monthArray[i][j] = [];
        if (i === 0){
          if(j === self.firstDay){
            self.monthArray[i][j].push(day++);
            self.firstDay++;
          } else {
            self.monthArray[i][j].push(lastDayPrev + 1 - self.firstDay);
            lastDayPrev++;
          }
        } else if (day <= self.numberOfDays){
          self.monthArray[i][j].push(day++);
        } else {
          self.monthArray[i][j].push(nextDay++);
          hasDays = false;
        }
        if (day > self.numberOfDays){
          hasDays = false;
        }
        self.monthArray[i][j].push(self.weekArray[j])
      } i++;
    }
  },
  nextMonth: function(){
    var self = this;
    if (self.month === 11){
      self.month = 0;
      self.year ++;
    } else {
      self.month++;
    }
    self.createCal();
    displayCal.call(self, self.letter);
  },
  prevMonth: function(){
    var self = this;
    if(self.month === 0){
      self.month = 11;
      self.year += -1;
    } else {
      self.month += -1;
    }
    self.createCal();
    displayCal.call(self, self.letter);
  },
  changeLetter: function(arg){
    var self = this;
    self.letter = arg;
    displayCal.call(self, self.letter);
  }
}

var displayCal = function(arg){
  var self = this;
  self.createCal();
  var letter = arg || 101;
  var monthName = ["Janvier", "Février", "Mars", "Avril", "Mai", "Juin", "Juillet", "Août", "Septembre", "Octobre", "Novembre", "Décembre"];
  var dayName = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"];
  
  document.querySelector("#month-title").innerHTML = monthName[self.month] + ' ' + self.year;
  let table = document.querySelector("#table"),
  row = [];
  table.innerHTML = '';
  let firstDay = new Date(self.year, self.month, 1).getDay();
  let holidayList = [];

  //table week
  for (var j = 0; j < self.monthArray.length; j++){
    row[j] = table.insertRow(j);

    //table days
    for(var i = 0; i<=6; i++){
      let cell = [];
      cell[i] = row[j].insertCell(i);
      cell[i].innerHTML = self.monthArray[j][i][0];

      //prev-month, next-month CSS class Logic (lighen day number colors of previous and next month)
      if(self.monthArray[j][i][0] > 10 && j < 1){
        cell[i].className = 'prev-month';
      } else if (self.monthArray[j][i][0] < 10 && j >= 4){
        cell[i].className = 'next-month';
      }

      //current-day logic
      if(self.monthArray[j][i][0] === self.today.getDate() && self.month === self.today.getMonth()){
        if(j < 1 && self.monthArray[j][i][0] < 10){
          cell[i].className = 'current-day';
        }else if (self.monthArray[j][i][0] > 10 && j >= 4){
          cell[i].className = 'current-day';
        }else if (j >= 1 && j < 4){
          cell[i].className = 'current-day';
        }
      }
      function modulus(setletter){
        return (j + setletter + self.whatWeek()) % 9 + 1;
      }
      //Whole Calendar Display
      if(letter === 101){
        // 8A 9B 1C 2D 3E 4F 5G 6H 7I
        let add_letter_night = function (html){cell[i].insertAdjacentHTML('beforeend','<div class = "moon"></div><div class = "night-text">' + html + '</div>');};
        let add_letter_day = function (html){cell[i].insertAdjacentHTML('beforeend','<div class = "sun"></div><div class = "day-text">' + html + '</div>');};
        let teams = [['A',8],['B',9],['C',1],['D',2],['E',3],['F',4],['G',5],['H',6],['I',7]];
        //letters of the two teams on a shift, by the same rule as the letter buttons below
        let teams_on = function (number1, number2){
          return teams.filter(function (team){
            return modulus(team[1]) === number1 || modulus(team[1]) === number2;
          }).map(function (team){ return team[0]; }).join(' ');
        };
        let shifts = self.monthArray[j][i][1];
        add_letter_night(teams_on(shifts[0], shifts[1]));
        add_letter_day(teams_on(shifts[2], shifts[3]));
      } else {
        //night class logic
        if(self.monthArray[j][i][1][0] === (modulus(letter)) || self.monthArray[j][i][1][1] === (modulus(letter))){
          cell[i].className = 'night';
        }
        //days class logic
        if(self.monthArray[j][i][1][2] === (modulus(letter)) || self.monthArray[j][i][1][3] === (modulus(letter))){
          cell[i].className = 'day';
        }
      }

      //statutory holidays: day number in red, name listed under the calendar
      let date = new Date(self.year, self.month, 1 - firstDay + j * 7 + i);
      let holiday = quebecHolidays(date.getFullYear())[date.getMonth() + '-' + date.getDate()];
      if(holiday){
        cell[i].classList.add('holiday');
        cell[i].title = holiday;
        if(date.getMonth() === self.month){
          holidayList.push(date.getDate() + ' ' + monthName[self.month].toLowerCase() + ' : ' + holiday);
        }
      }
    }
  }
  document.querySelector("#holidays").innerHTML = holidayList.join('<br>');

  //day name header (thead)
  let header = table.createTHead();
  let head = header.insertRow(0);
  for(var k = 0; k<=6; k++){
    let dayCell = [];
    dayCell[k] = head.insertCell(k);
    dayCell[k].innerHTML = dayName[k];
  }
}