var roleMiner = require('role.miner');
var roleUpgrader = require('role.upgrader');
var roleHauler = require('role.hauler');
var roleStarter = require('role.starter');
var roleScout = require('role.scout');
var creepFunctions = require('creepFunctions');
var roomPositionFunctions = require('roomPositionFunctions');
var rooms = require('rooms');


module.exports.loop = function () {

  clearMemory();
  consoleStart();

  rooms();

  for(var name in Game.creeps) {
    var creep = Game.creeps[name];
    if(creep.memory.role == 'starter') {
        roleStarter.run(creep);
    }
    if(creep.memory.role == 'scout') {
        roleScout.run(creep);
    }
    if(creep.memory.role == 'miner') {
        roleMiner.run(creep);
    }
    if(creep.memory.role == 'upgrader') {
        roleUpgrader.run(creep);
    }
    if(creep.memory.role == 'hauler') {
        roleHauler.run(creep);
    }
  }

  console.log("####################### " + Math.round(Game.cpu.getUsed()*100)/100 + " of " + Game.cpu.limit +
    " (" + Math.round(Game.cpu.getUsed() / Game.cpu.limit * 100) + "%) #######################");

}

function consoleStart() {
  var starters = _.filter(Game.creeps, (creep) => creep.memory.role == 'starter');
  var scouts = _.filter(Game.creeps, (creep) => creep.memory.role == 'scout');
  var miners = _.filter(Game.creeps, (creep) => creep.memory.role == 'miner');
  var upgrader = _.filter(Game.creeps, (creep) => creep.memory.role == 'upgrader');
  var haulers = _.filter(Game.creeps, (creep) => creep.memory.role == 'hauler');

  console.log();
  console.log();
  console.log("########################## Tick " + Game.time + " ##########################");
  console.log("Sta: " + starters.length + ", Scouts: "+ scouts.length + ", Min: "+ miners.length + ", Hau: "+ haulers.length + ", Upgr: "+ upgrader.length);
}



function clearMemory() {
  for (var i in Memory.creeps) {
      if (!Game.creeps[i]) {
          delete Memory.creeps[i];
      }
  }
}
