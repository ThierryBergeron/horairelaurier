Date.prototype.getWeek = function (dowOffset) {
/*getWeek() was developed by Nick Baicoianu at MeanFreePath: http://www.epoch-calendar.com */

  dowOffset = typeof(dowOffset) == 'int' ? dowOffset : 0; //default dowOffset to zero
  var newYear = new Date(this.getFullYear(),0,1);
  var day = newYear.getDay() - dowOffset; //the day of week the year begins on
  day = (day >= 0 ? day : day + 7);
  var daynum = Math.floor((this.getTime() - newYear.getTime() - 
  (this.getTimezoneOffset()-newYear.getTimezoneOffset())*60000)/86400000) + 1;
  var weeknum;
  //if the year starts before the middle of a week
  if(day < 4) {
    weeknum = Math.floor((daynum+day-1)/7) + 1;
    if(weeknum > 52) {
      nYear = new Date(this.getFullYear() + 1,0,1);
      nday = nYear.getDay() - dowOffset;
      nday = nday >= 0 ? nday : nday + 7;
      /*if the next year starts before the middle of
        the week, it is week #1 of that year*/
      weeknum = nday < 4 ? 1 : 53;
    }
  }
  else {
    weeknum = Math.floor((daynum+day-1)/7);
  }
  return weeknum;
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
  whatWeek: function(){
    var self = this;
    let week = new Date (self.year, self.month, 1).getWeek();
    let cleanWeek = week % 9;
    if (self.year === 2018){
      return cleanWeek + 8;  
    } else {
      //8 is the number to correctly start the week number sequence, we add 7 weeks shift every year after that.
      return (cleanWeek + 8 + (self.year - 2018) * 7) % 9;
    }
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
        let current_letter1 = self.monthArray[j][i][1][0];
        let current_letter2 = self.monthArray[j][i][1][1];
        let current_letter3 = self.monthArray[j][i][1][2];
        let current_letter4 = self.monthArray[j][i][1][3];
        let array_letter_number1 = [8,9,1,2,3,4,5,6,7,8,9,1,2,3,4,5,6,7]
        let array_pair = [['A F', 'A E'],['B G', 'B F'], ['C H', 'C G'], ['D I', 'D H'], ['A E','E I'],['B F', 'A F'],['C G', 'B G'],['D H', 'C H'],['E I', 'D I']]
        for(var x = 0; x<=8; x++){   
          if (modulus(array_letter_number1[x]) === (current_letter2 || current_letter1)){
            if (modulus(array_letter_number1[x+5]) === (current_letter1 || current_letter2)){
            add_letter_night(array_pair[x][0]);
            } else {
            add_letter_night(array_pair[x][1]);
            }
          }
        };
        for(var y = 0; y<=8; y++){   
          if (modulus(array_letter_number1[y]) === (current_letter3 || current_letter4)){
            if (modulus(array_letter_number1[y+5]) === (current_letter3 || current_letter4)){
            add_letter_day(array_pair[y][0]);
            } else {
            add_letter_day(array_pair[y][1]);
            }
          }
        };/*
        for(var y = 0; y<5; y++){
          if (modulus(array_letter_number2[y]) === (current_letter2 || current_letter1)){
            if (modulus(array_letter_number2[y+5]) === (current_letter1 || current_letter2)){
            add_letter_night(array_pair[y][0]);
            } else {
            add_letter_night(array_pair[y][1]);
            }
          }       
        };/*
        for(var x = 0; x<4; x++){   
          if (modulus(array_letter_number1[x]) === (current_letter3 || current_letter4)){
            if (modulus(array_letter_number1[x+5]) === (current_letter3 || current_letter4)){
            add_letter_day(array_pair[x][0]);
            } else {
            add_letter_day(array_pair[x][1]);
            }
          }
        };
        for(var y = 0; y<5; y++){
          if (modulus(array_letter_number2[y]) === (current_letter3 || current_letter4)){
            if (modulus(array_letter_number2[y+5]) === (current_letter3 || current_letter4)){
            add_letter_day(array_pair[y][0]);
            } else {
            add_letter_day(array_pair[y][1]);
            }
          }          
        };*/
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
    }
  }
  //day name header (thead)
  let header = table.createTHead();
  let head = header.insertRow(0);
  for(var k = 0; k<=6; k++){
    let dayCell = [];
    dayCell[k] = head.insertCell(k);
    dayCell[k].innerHTML = dayName[k];
  }
}