

function spawning(room) {
  if (room.energyAvailable >= 250) {
    if (room.controller.level <= 2 || room.energyCapacityAvailable < 10000) {
      //starting squad
      earlySpawning(room);
    } else if (room.energyAvailable >= 700) {
      _.forEach(sources, function(sourceEntry, key) {

        let data = _.get(room.memory, ['resources', room.name, 'energy', sourceEntry.id]);
        let needsMiner = true;
        let source = Game.getObjectById(key);
        _.forEach(Game.creeps, function(creep) {
          if (creep.memory.role == 'miner' && source.pos.isNearTo(creep.memory.containerPos[0], creep.memory.containerPos[1])) {
            needsMiner = false;
          }
        });
        if (needsMiner) {
          //spawn miner
        }
      });





  }
}
}


function earlySpawning(room) {

  //spawn a starter that harvest local sources if there arent too many already
  let sources = _.get(room.memory, ['resources', room.name, 'resources']);
  let spawned = false;
  _.forEach(sources, function(sourceEntry, key) {
    let amountAlreadyOnThatSource = 0;
    let source = Game.getObjectById(key);
    _.forEach(Game.creeps, function(creep) {
      if (creep.memory.role == 'miner' && source.pos.x == creep.memory.containerPos[0] && source.pos.x == creep.memory.containerPos[0]) {
        amountAlreadyOnThatSource += 100;
      } else if (creep.memory.role == 'starter' && creep.memory.source == key) {
        amountAlreadyOnThatSource++;
      }
    });

    if (sourceEntry.harvestSpots * 1.5 > amountAlreadyOnThatSource) { //todo calculate how many exactly i want based on travel time and ticks to die
      spawnStarter(room, key, room.name, room.name);
      spawned = true;
      return false;
    }
  });


  //maybe remote harvesting
  let neighbourRooms = _.get(Memory, ['roomData', room.name, 'exits']);
  _.forEach(neighbourRooms, function(neighbour) {

    let sources = _.get(Memory, ['roomData', room.name, 'resources']);
    if (sources !== null && sources.length > 0) { //null: room has no sources
      _.forEach(sources, function(source) {

        if (!spawned) {
        
          let neighbourRooms = _.get(Memory, ['roomData', room.name, 'exits']);
          _.forEach(neighbourRooms, function(neighbour) {

            let scouted = _.get(Memory, ['roomData', neighbour, 'scouted']);
            if (scouted === undefined || !scouted) {
              //room has not been scouted yet, spawn scout if theres none already
              scoutUnderway = false;
              _.forEach(Game.creeps, function(creep) {
                if (creep.memory.role == 'scout' && creep.memory.targetRoom == neighbour) {
                  scoutUnderway = true;
                }
              });
              if (!scoutUnderway) {
                spawnScout(room, neighbour);
              }
            }
          });
        } else {
          sources = _.get(Memory, ['roomData', room.name, 'resources']);
          if (sources !== null && sources.length > 0) { //null: room has no sources
            _.forEach(sources, function(source) {

              let amount = 0;
              _.forEach(Game.creeps, function(creep) {
                if (creep.memory.role == 'starter' && creep.memory.source == source.sourceId) {
                  amount++;
                }
              });

              if (source.harvestSpots > amount) {
                spawnStarter(room, source.sourceId, neighbour, room.name);
                spawned = true;
                return false;
              }
            });
          }
        }
      });
    }
  });
}

function spawnMiner(room, containerPos) {
  getSpawn(room).spawnCreep([WORK, WORK, WORK, WORK, WORK, MOVE], 'miner' + Game.time, {
    memory: {
      role: 'miner',
      containerPos: containerPos
    }
  });

}

function spawnScout(room, targetRoom) {
  getSpawn(room).spawnCreep([MOVE], 'scout' + Game.time, {
    memory: {
      role: 'scout',
      targetRoom: targetRoom
    }
  });

}

function spawnStarter(room, sourceId, targetRoom, home) {
  getSpawn(room).spawnCreep([WORK, CARRY, MOVE, MOVE], 'starter' + Game.time, {
    memory: {
      role: 'starter',
      source: sourceId,
      targetRoom: targetRoom,
      home: home
    }
  });
}


function spawnMiner(room) {

  getSpawn(room).spawnCreep([WORK, WORK, WORK, WORK, WORK, CARRY, MOVE, MOVE, MOVE], 'miner' + Game.time, {
    memory: {
      role: 'miner'
    }
  });
}


function spawnUpgrader(room) {
  var energyToSpend = Math.floor(room.energyAvailable / 100) * 100;
  const body = [];
  while (energyToSpend >= 100) {
    body.push(CARRY);
    body.push(MOVE);
    energyToSpend -= 100;
    body.push(WORK);
    energyToSpend -= 100;
  }
  getSpawn(room).spawnCreep(body, 'upgrader' + Game.time, {
    memory: {
      role: 'upgrader'
    }
  });
}

function getSpawn(room) {
  return room.find(FIND_MY_SPAWNS)[0];
}

module.exports = spawning;
