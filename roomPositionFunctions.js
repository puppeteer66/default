

RoomPosition.prototype.getAdjacentPositions = function getAdjacentPositions(){
  //returns the 8 adjacent squares to a position, not including mag edges
  var positions = [];

  let startX = this.x -1 || 1;
  let startY = this.y -1 || 1;

  for (x = startX; x <= this.x + 1 && x < 49; x++) {
      for (y = startY; y <= this.y + 1 && y < 49; y++) {
        if( x !== this.x || y !== this.y) {
          positions.push(new RoomPosition(x, y, this.roomName));
        }
  }
}

return positions;
}


RoomPosition.prototype.getWalkableAdjacentPositions = function getWalkableAdjacentPositions(){
  let nearbyPositions = this.getAdjacentPositions();
  let terrain = Game.map.getRoomTerrain(this.roomName);
  let walkablePositions = _.filter(nearbyPositions, function(pos) {
    return terrain.get(pos.x, pos.y) !== TERRAIN_MASK_WALL;
  });
  return walkablePositions;
}


RoomPosition.prototype.getOpenAdjacentPositions = function getOpenAdjacentPositions(){
  let walkablePositions = this.getWalkableAdjacentPositions();
  let freePositions = _.filter(walkablePositions, function(pos) {
    return !pos.lookFor(LOOK_CREEPS).length;
  });
  return freePositions;
}

RoomPosition.prototype.isSamePosition = function isSamePosition(pos2){
  return this.x == pos2.x && this.y == pos2.y;
}
