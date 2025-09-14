var roomDefense = require('rooms.defense');
var spawning = require('rooms.spawning');
var construction = require('rooms.construction');
var bunkerBlueprint = require('bunker');


function rooms() {
  _.forEach(Game.rooms, function(room) {

    scout(room);

    if (room && room.controller && room.controller.my) {
      console.log(room.name + " --- energy: " + room.energyAvailable);


      roomDefense(room);
      spawning(room);

      if (room.controller.level >= 3) {
        construction(room);
      }
    }
  });
}



function plan(room) {
  //get positions of interest
  let interestingPositions 
  = []
  if (room && room.controller && room.controller.my) {
    interestingPositions.push(controllerroom.controller.pos);
  }
}

function scout(room) {

  let scouted = _.get(Memory, ['roomData', room.name, 'scouted']);
  if (scouted === undefined) {
    _.set(Memory, ['roomData', room.name, 'scouted'], false);
  }
  if (!scouted) {
    scoutExits(room);
    scoutSources(room);
    _.set(Memory, ['roomData', room.name, 'scouted'], true);
  }
}


//energy sources



function scoutSources(room) {
  let sources = room.find(FIND_SOURCES);
  if (sources.length > 0) {

      let data = _.get(Memory, ['roomData', room.name, 'resources']);
      if (data === undefined) {
        _.set(Memory, ['roomData', room.name, 'resources'], {});
      }


    _.forEach(sources, function(source) {

      let data = _.get(Memory, ['roomData', room.name, 'resources', source.id]);
      if (data === undefined) {
        _.set(Memory, ['roomData', room.name, 'resources', source.id], {});
      }

      let sourceEntry = {
        harvestSpots: source.pos.getWalkableAdjacentPositions().length,
        type: RESOURCE_ENERGY
      };
      _.set(Memory, ['roomData', room.name, 'resources', source.id], sourceEntry);

    });
  } else {
    _.set(Memory, ['roomData', room.name, 'resources'], null);
  }

}

function scoutExits(room) {

  let exits = []

  if (room.findExitTo(getNeighbourName(room, TOP)) == FIND_EXIT_TOP) {
    if (!hasNoobWall(room.lookAtArea(0, 0, 0, 49, true))) {
      exits.push(getNeighbourName(room, TOP));
    }
  }

  if (room.findExitTo(getNeighbourName(room, RIGHT)) == FIND_EXIT_RIGHT) {
    if (!hasNoobWall(room.lookAtArea(0, 49, 49, 49, true))) {
      exits.push(getNeighbourName(room, RIGHT));
    }
  }
  if (room.findExitTo(getNeighbourName(room, BOTTOM)) == FIND_EXIT_BOTTOM) {
    if (!hasNoobWall(room.lookAtArea(49, 0, 49, 49, true))) {
      exits.push(getNeighbourName(room, BOTTOM));
    }
  }
  if (room.findExitTo(getNeighbourName(room, LEFT)) == FIND_EXIT_LEFT) {
    if (!hasNoobWall(room.lookAtArea(0, 0, 49, 0, true))) {
      exits.push(getNeighbourName(room, LEFT));
    }
  }


  let data = _.get(Memory, [room.name, 'exits']);
  if (data === undefined) {
    _.set(Memory, ['roomData', room.name, 'exits'], {});
  }
  _.set(Memory, ['roomData', room.name, 'exits'], exits);
}


function getNeighbourName(room, direction) {

  let ew = room.name.substring(0, 1);
  let x;
  let sn;
  let y;

  if (isNaN(room.name.substring(2, 3))) { 
    x = room.name.substring(1, 2);
    sn = room.name.substring(2, 3);
    y = room.name.substring(3);
  } else {
    x = oom.name.substring(1, 3);
    sn = room.name.substring(3, 4);
    y = room.name.substring(4);
  }

  if (direction == TOP) {
    if (sn == 'N') {
      y = parseInt(y) + 1;
    } else {
      if (parseInt(y) > 0) {
        y = parseInt(y) - 1;
      } else {
        sn = 'N';
      }
    }

  } else if (direction == RIGHT) {
    if (ew == 'E') {
      x = parseInt(x) + 1;
    } else {
      if (parseInt(x) > 0) {
        x = parseInt(x) - 1;
      } else {
        ew = 'E';
      }
    }

  } else if (direction == BOTTOM) {
    if (sn == 'S') {
      y = parseInt(y) + 1;
    } else {
      if (parseInt(y) > 0) {
        y = parseInt(y) - 1;
      } else {
        sn = 'S';
      }
    }

  } else { //LEFT
    if (ew == 'W') {
      x = parseInt(x) + 1;
    } else {
      if (parseInt(x) > 0) {
        x = parseInt(x) - 1;
      } else {
        ew = 'W';
      }
    }
  }

  return ew + x + sn + y;
}



function hasNoobWall(areaObj) {
  //looks for a noobwall. there must be a tile without terrain wall and without constructed wall
  var hasNoobWall = true;
  _.forEach(areaObj, function(pos1) {
    if (pos1.type == "terrain" && pos1.terrain != "wall") {
      let structure = _.filter(areaObj, (pos2) => pos2.type == LOOK_STRUCTURES && pos1.x == pos2.x && pos1.y == pos2.y);
      if (!structure || structure.length == 0) {
        hasNoobWall = false;
        return false;
      }
    }
  });
  return hasNoobWall;
}
















































function setBunkerData(room) {
  let spawns = room.find(FIND_MY_SPAWNS);
  if (spawns && spawns.length > 0) {

    let anchor = [spawns[0].pos.x - bunkerBlueprint.spawn[0][0], spawns[0].pos.y - bunkerBlueprint.spawn[0][1]];
    _.set(room.memory, ['bunker', 'anchor'], anchor);

    setBunkerRoadsComplete(room, anchor);
    setContainerPositions(room, anchor);



    if (false) {
      _.set(room.memory, ['bunker', 'hasContainerWithRoads'], true)
    }
  }
}


function setBunkerRoadsComplete(room, anchor) {
  for (let i = 0; i < bunkerBlueprint.road.length; i++) {
    let posX = parseInt(bunkerBlueprint.road[i][0]) + anchor[0];
    let posY = parseInt(bunkerBlueprint.road[i][1]) + anchor[1];
    let structures = room.lookForAt(LOOK_STRUCTURES, posX, posY);
    let roads = _.filter(structures, (struct) => struct.type == STRUCTURE_ROAD);
    if (!roads || roads.length == 0) {
      _.set(room.memory, ['bunker', 'hasBunkerRoadsCompleted'], false);
      return;
    }
  }
  _.set(room.memory, ['bunker', 'hasBunkerRoadsCompleted'], true);
}

function setContainerPositions(room, anchor) {
  let sources = room.find(FIND_SOURCES);
  let bunkerMid = [anchor[0] + 6, anchor[1] + 6]

  _.forEach(sources, function(source) {

    let containerPos;

    _.forEach(source.pos.getWalkableAdjacentPositions(), function(walkablePos) {
      if (!containerPos) {
        containerPos = walkablePos;
      }
      let previousDistance = Math.hypot(containerPos.x - bunkerMid[0], containerPos.y - bunkerMid[1]);
      let newDistance = Math.hypot(walkablePos.x - bunkerMid[0], walkablePos.y - bunkerMid[1]);
      if (newDistance < previousDistance) {
        containerPos = walkablePos;
      }
    });
    _.set(room.memory, ['resources', room.name, 'energy', source.id, 'containerPos'], containerPos)
  });
}


module.exports = rooms;
