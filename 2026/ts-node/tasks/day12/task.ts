import { toLines } from '../../lib/parse-input';
import { timing } from '../../lib/timing';

type RoomData = {
  name: string;
  mundane: string[];
  recursive: string[];
};

function buildMapData(input: string[]): Map<string, RoomData> {
  const map = new Map<string, RoomData>();

  const roomRegex = /"(.)"/g;
  let blankLineCount = 0;
  let currentRoom: RoomData = {
    name: '',
    mundane: [],
    recursive: [],
  };

  for (const line of input) {
    if (line === '') {
      blankLineCount++;
      if (blankLineCount >= 2) {
        map.set(currentRoom.name, currentRoom);
        currentRoom = {
          name: '',
          mundane: [],
          recursive: [],
        };
        blankLineCount = 0;
        break;
      }
      continue;
    }

    const matchRoomName = line.match(roomRegex);
    if (matchRoomName) {
      blankLineCount = 0;
      const roomName = matchRoomName[0].replaceAll('"', '');
      currentRoom = { ...currentRoom, name: roomName };
      continue;
    }

    if (line.includes('.') || line.includes('#')) {
      blankLineCount = 0;
      currentRoom.mundane.push(line);
      continue;
    }

    blankLineCount = 0;
    currentRoom.recursive.push(line);
  }

  return map;
}

function part1(map: Map<string, RoomData>) {}

function go(): void {
  timing('task', () => {
    const input = timing('parse-input', () => toLines('./sample.txt'));

    const map = timing('build-map', () => buildMapData(input));

    timing('part 1', () => console.log('PART 1: ', part1(map)));
  });
}

go();
