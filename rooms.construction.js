var roomPositionFunctions = require('roomPositionFunctions');
var bunkerBlueprint = require('bunker');



function construction(room) {



  let sites = room.find(FIND_MY_CONSTRUCTION_SITES);
  if (!sites || !sites.length || sites.length == 0) {

    //RCL 3
    let myExtensions = room.find(FIND_MY_STRUCTURES, { filter: { structureType: STRUCTURE_EXTENSION }});
    if (myExtensions.length < 10) {
      buildNextBunkerStructure(room, STRUCTURE_EXTENSION);
      return;
    }

    let containers = room.find(FIND_STRUCTURES, { filter: { structureType: STRUCTURE_CONTAINER }});
    let sources = room.find(FIND_SOURCES);
    if (sources.length > containers.length) {
      buildContainer(room);
      return;
    }

    let myTowers = room.find(FIND_MY_STRUCTURES, { filter: { structureType: STRUCTURE_TOWER }});
    if (myTowers.length == 0) {
      buildNextBunkerStructure(room, STRUCTURE_TOWER);
      return;
    }

    if (!_.get(room.memory, ['bunker', 'hasBunkerRoadsCompleted'])) {
      buildNextBunkerStructure(room, STRUCTURE_ROAD);
      return;
    }

    if (!_.get(room.memory, ['bunker', 'hasContainerWithRoads'])) {
      //buildContainerPaths(room);
      return;
    }

    //RCL 4
    if (myExtensions.length < 20) {
      buildNextBunkerStructure(room, STRUCTURE_EXTENSION);
      return;
    }

    let myStorage = room.find(FIND_MY_STRUCTURES, { filter: { structureType: STRUCTURE_STORAGE }});
    if (myExtensions.length == 0) {
      buildNextBunkerStructure(room, STRUCTURE_STORAGE);
      return;
    }
  }
}

function buildContainer(room) {
  let sources = room.find(FIND_SOURCES);
  _.forEach(sources, function(source) {
    let containerPos = _.get(room.memory, ['resources', room.name, 'energy', source.id, 'containerPos']);
    room.createConstructionSite(containerPos, STRUCTURE_CONTAINER);
  });
}



function buildNextBunkerStructure(room, structureType) {
  let anchor = _.get(room.memory, ['bunker', 'anchor']);
  console.log(anchor);
  for (var type in bunkerBlueprint) {
    if (type == structureType) {
      for (let i = 0; i < bunkerBlueprint[type].length; i++) {
        let posX = parseInt(bunkerBlueprint[type][i][0]) + anchor[0];
        let posY = parseInt(bunkerBlueprint[type][i][1]) + anchor[1];
        let structuresInTheWay = room.lookForAt(LOOK_STRUCTURES, posX, posY);
        if (!structuresInTheWay || structuresInTheWay.length == 0) {
          let result = room.createConstructionSite(posX, posY, type);
            break;
        }
      }
    }
  }
}

function buildContainerPaths(room) {
  let anchor = _.get(room.memory, ['bunker', 'anchor']);
  let bunkerMid = [anchor[0] + 6, anchor[1] + 6]

  let goal = {
    pos: bunkerMid,
    range: 7
  };

  let path = PathFinder.search(
    containerPos, goal, {
      // This is where i want to build roads, so i dont care about swamps
      plainCost: 1,
      swampCost: 1,
      roomCallback: function(roomName) {
        let room = Game.rooms[roomName];
        return new PathFinder.CostMatrix;
      },
    }
  );

  if (!path.incomplete) {
    let roadPath = path.path;
    console.log("sdfAFSF " + path.path);
  }
}

module.exports = construction;
