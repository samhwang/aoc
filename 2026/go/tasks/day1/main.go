package main

import (
	"cmp"
	"fmt"
	"slices"
	"strconv"
	"time"

	"aoc/internal/parse-input"
)

type Occurence struct {
	id    string
	count int
}

func buildOccurenceMap(input []string) []Occurence {
	occurenceMap := []Occurence{}
	for i := range input {
		index := slices.IndexFunc(occurenceMap, func(j Occurence) bool {
			return j.id == input[i]
		})
		if index == -1 {
			occurenceMap = append(occurenceMap, Occurence{input[i], 1})
			continue
		}

		occurenceMap[index].count = occurenceMap[index].count + 1
	}
	return occurenceMap
}

func calculate(occurenceMap []Occurence) int64 {
	var result int64 = 1
	for i := range 3 {
		value, _ := strconv.ParseInt(occurenceMap[i].id, 10, 0)
		result = result * value
	}
	return result
}

func part1(occurenceMap []Occurence) int64 {
	toSorted := slices.Clone(occurenceMap)
	slices.SortFunc(toSorted, func(x, y Occurence) int {
		return cmp.Compare(y.count, x.count)
	})
	return calculate(toSorted)
}

func part2(occurenceMap []Occurence) int64 {
	toSorted := slices.Clone(occurenceMap)
	slices.SortFunc(toSorted, func(x, y Occurence) int {
		return cmp.Compare(x.count, y.count)
	})
	return calculate(toSorted)
}

func main() {
	start := time.Now()

	parseStart := time.Now()
	input, err := parse.Lines("./input.txt")
	if err != nil {
		panic(err)
	}
	fmt.Printf("parse-input: %s\n", time.Since(parseStart))

	buildOccurenceMapStart := time.Now()
	occurenceMap := buildOccurenceMap(input)
	fmt.Printf("build-occurence-map: %s\n", time.Since(buildOccurenceMapStart))

	p1Start := time.Now()
	fmt.Println("PART 1: ", part1(occurenceMap))
	fmt.Printf("part 1: %s\n", time.Since(p1Start))

	p2Start := time.Now()
	fmt.Println("PART 2: ", part2(occurenceMap))
	fmt.Printf("part 2: %s\n", time.Since(p2Start))

	fmt.Printf("task: %s\n", time.Since(start))
}
