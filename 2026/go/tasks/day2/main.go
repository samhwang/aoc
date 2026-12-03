package main

import (
	"fmt"
	"slices"
	"time"

	"aoc/internal/parse-input"
)

type StepValue map[rune]int

type StepMap map[rune]StepValue

var STEP_MAP = StepMap{
	'r': StepValue{
		'r': 6,
		'o': 1,
		'y': 2,
		'g': 3,
		'b': 4,
		'v': 5,
	},
	'o': StepValue{
		'r': 5,
		'o': 6,
		'y': 1,
		'g': 2,
		'b': 3,
		'v': 4,
	},
	'y': StepValue{
		'r': 4,
		'o': 5,
		'y': 6,
		'g': 1,
		'b': 2,
		'v': 3,
	},
	'g': StepValue{
		'r': 3,
		'o': 4,
		'y': 5,
		'g': 6,
		'b': 1,
		'v': 2,
	},
	'b': StepValue{
		'r': 2,
		'o': 3,
		'y': 4,
		'g': 5,
		'b': 6,
		'v': 1,
	},
	'v': StepValue{
		'r': 1,
		'o': 2,
		'y': 3,
		'g': 4,
		'b': 5,
		'v': 6,
	},
}

func part1(input string) int {
	currentWaypoint := 'r'
	distance := 0
	for _, j := range input {
		steps := STEP_MAP[currentWaypoint][j]
		currentWaypoint = j
		distance += steps
	}
	return distance
}

type WaypointCount struct {
	waypoint rune
	count    int
}

func part2(input string) int {
	waypointCount := []WaypointCount{}
	for _, j := range input {
		currentRecordIndex := slices.IndexFunc(waypointCount, func(r WaypointCount) bool {
			return r.waypoint == j
		})
		if currentRecordIndex == -1 {
			waypointCount = append(waypointCount, WaypointCount{j, 1})
		} else {
			waypointCount[currentRecordIndex].count = waypointCount[currentRecordIndex].count + 1
		}
	}
	instruction := []rune("")
	instructionOrder := []rune("rvbgyo")
	for _, wp := range instructionOrder {
		recordIndex := slices.IndexFunc(waypointCount, func(r WaypointCount) bool {
			return r.waypoint == wp
		})
		if recordIndex == -1 {
			continue
		}
		for range waypointCount[recordIndex].count {
			instruction = append(instruction, wp)
		}
	}
	return part1(string(instruction))
}

func main() {
	start := time.Now()

	parseStart := time.Now()
	input, err := parse.Lines("./input.txt")
	if err != nil {
		panic(err)
	}
	fmt.Printf("parse-input: %s\n", time.Since(parseStart))

	p1Start := time.Now()
	fmt.Println("PART 1: ", part1(input[0]))
	fmt.Printf("part 1: %s\n", time.Since(p1Start))

	p2Start := time.Now()
	fmt.Println("PART 2: ", part2(input[0]))
	fmt.Printf("part 2: %s\n", time.Since(p2Start))

	fmt.Printf("task: %s\n", time.Since(start))
}
