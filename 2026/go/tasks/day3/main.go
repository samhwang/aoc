package main

import (
	"fmt"
	"time"

	"aoc/internal/parse-input"
)

type Coordinates struct {
	x, y int
}

func buildMap(input []string) []Coordinates {
	coordinatesMap := []Coordinates{}
	for lineIndex, line := range input {
		for charIndex, char := range line {
			if char == '.' {
				continue
			}
			coordinatesMap = append(coordinatesMap, Coordinates{charIndex, lineIndex})
		}
	}
	return coordinatesMap
}

func hasPoint(coordinatesMap []Coordinates, point Coordinates) bool {
	found := false
	for _, tree := range coordinatesMap {
		if tree.x == point.x && tree.y == point.y {
			found = true
			break
		}
	}
	return found
}

// given the starting point, it can form a valid square if the remaining 3 corners can be found within the map.
func isValidSqure(coordinatesMap []Coordinates, point Coordinates, size int) bool {
	hasBottomLeft := hasPoint(coordinatesMap, Coordinates{point.x, point.y + size})
	hasTopRight := hasPoint(coordinatesMap, Coordinates{point.x + size, point.y})
	hasBottomRight := hasPoint(coordinatesMap, Coordinates{point.x + size, point.y + size})
	return hasBottomLeft && hasTopRight && hasBottomRight
}

// Count how many squares can be formed within the input parameter.
func part1(coordinatesMap []Coordinates, max int) int {
	numSquares := 0
	for _, point := range coordinatesMap {
		for i := 1; i < max-point.x; i++ {
			if isValidSqure(coordinatesMap, point, i) {
				numSquares += 1
			}
		}
	}
	return numSquares
}

func getCornerFromVector(point Coordinates, vector Coordinates) Coordinates {
	return Coordinates{point.x + vector.x, point.y + vector.y}
}

// With 2 points and an edge, try to turn it 90 degrees to see if it can find the other 2 corners in the map
// to form a square.
func isValidSquareIncludingRotated(coordinatesMap []Coordinates, point1 Coordinates, point2 Coordinates) bool {
	firstEdgeVector := Coordinates{point2.x - point1.x, point2.y - point1.y}
	rotatedEdgeVector := Coordinates{-firstEdgeVector.y, firstEdgeVector.x}

	cornerNextToFirstPoint := getCornerFromVector(point1, rotatedEdgeVector)
	cornerNextToSecondPoint := getCornerFromVector(point2, rotatedEdgeVector)

	return hasPoint(coordinatesMap, cornerNextToFirstPoint) && hasPoint(coordinatesMap, cornerNextToSecondPoint)
}

func part2(coordinatesMap []Coordinates) int {
	numSquares := 0
	for index1 := range coordinatesMap {
		point1 := coordinatesMap[index1]
		for index2 := index1 + 1; index2 < len(coordinatesMap); index2++ {
			point2 := coordinatesMap[index2]
			if isValidSquareIncludingRotated(coordinatesMap, point1, point2) {
				numSquares += 1
			}
		}
	}

	// each square is tested via 2 parallel pairs of sides (because a square has 4 sides, duh)
	// Each pair gets tested in 1 direction, and only 1 side of each pair can turn into
	// the square (i.e. it can reach the other 2 corners of the square), the other will turn away.
	return numSquares / 2
}

func main() {
	start := time.Now()

	parseStart := time.Now()
	input, err := parse.Lines("./input.txt")
	if err != nil {
		panic(err)
	}
	fmt.Printf("parse-input: %s\n", time.Since(parseStart))

	buildMapStart := time.Now()
	coordinatesMap := buildMap(input)
	fmt.Printf("build-map: %s\n", time.Since(buildMapStart))

	p1Start := time.Now()
	fmt.Println("PART 1: ", part1(coordinatesMap, len(input)))
	fmt.Printf("part 1: %s\n", time.Since(p1Start))

	p2Start := time.Now()
	fmt.Println("PART 2: ", part2(coordinatesMap))
	fmt.Printf("part 2: %s\n", time.Since(p2Start))

	fmt.Printf("task: %s\n", time.Since(start))
}
