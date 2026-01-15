# res://engine/LocationManager.gd
# CONTINUITY - Location Management System
# Handles the 4 map locations and corridor travel
extends Node

# ============================================================================
# SIGNALS
# ============================================================================
signal location_changed(from_location, to_location)
signal travel_started(from_location, to_location, cost)
signal travel_blocked(reason)
signal interaction_available(interaction_point)

# ============================================================================
# LOCATION DEFINITIONS
# ============================================================================
const LOCATIONS: Dictionary = {
	"home": {
		"name": "Residence Unit",
		"description": "Your allocated living space.",
		"interaction_points": [
			{"id": "mailbox", "name": "Mailbox", "action": "check_mail"},
			{"id": "desk", "name": "Desk", "action": "use_desk"},
			{"id": "bed", "name": "Rest Area", "action": "rest"},
			{"id": "door", "name": "Exit", "action": "leave"}
		],
		"has_desk": true,
		"travel_cost_from": {
			"processing": 15,
			"archive": 18,
			"university": 20,
			"allocation": 22
		}
	},
	"processing": {
		"name": "Processing Center",
		"description": "Administrative services.",
		"interaction_points": [
			{"id": "window_a", "name": "Window A", "action": "submit"},
			{"id": "window_b", "name": "Window B", "action": "inquiry"},
			{"id": "stamp_station", "name": "Stamp Station", "action": "stamp"},
			{"id": "exit", "name": "Exit", "action": "leave"}
		],
		"has_desk": false,
		"documents_viewable": ["enrollment_permit", "work_allocation", "residence_registration"],
		"travel_cost_from": {
			"home": 15,
			"archive": 3,  # Adjacent
			"university": 12,
			"allocation": 18
		}
	},
	"archive": {
		"name": "Records Archive",
		"description": "Document storage and verification.",
		"interaction_points": [
			{"id": "terminal", "name": "Lookup Terminal", "action": "lookup"},
			{"id": "clerk", "name": "Clerk Window", "action": "request"},
			{"id": "filing", "name": "Filing Cabinet", "action": "cross_reference"},
			{"id": "exit", "name": "Exit", "action": "leave"}
		],
		"has_desk": true,
		"documents_viewable": ["status_notice", "verification_request"],
		"travel_cost_from": {
			"home": 18,
			"processing": 3,  # Adjacent
			"university": 15,
			"allocation": 20
		}
	},
	"university": {
		"name": "Education Center",
		"description": "Academic enrollment and progress.",
		"interaction_points": [
			{"id": "registrar", "name": "Registrar", "action": "enrollment"},
			{"id": "board", "name": "Notice Board", "action": "check_status"},
			{"id": "office", "name": "Faculty Office", "action": "academic"},
			{"id": "exit", "name": "Exit", "action": "leave"}
		],
		"has_desk": true,
		"documents_viewable": ["enrollment_permit"],
		"travel_cost_from": {
			"home": 20,
			"processing": 12,
			"archive": 15,
			"allocation": 25
		}
	},
	"allocation": {
		"name": "Work Allocation Office",
		"description": "Employment assignment and payment.",
		"interaction_points": [
			{"id": "assignment", "name": "Assignment Desk", "action": "work_assignment"},
			{"id": "payment", "name": "Payment Window", "action": "collect_payment"},
			{"id": "schedule", "name": "Schedule Board", "action": "check_schedule"},
			{"id": "exit", "name": "Exit", "action": "leave"}
		],
		"has_desk": false,
		"documents_viewable": ["work_allocation"],
		"travel_cost_from": {
			"home": 22,
			"processing": 18,
			"archive": 20,
			"university": 25
		}
	}
}

# ============================================================================
# CORRIDOR SYSTEM - The outside world
# ============================================================================
const CORRIDOR_BASE_COST: int = 5  # Base cost to walk corridor

# Obstacles that appear over time, increasing travel cost
var _corridor_obstacles: Array = []
var _second_desk_added: bool = false

# ============================================================================
# STATE
# ============================================================================
var current_location: String = "home"
var visited_this_cycle: Array = []

# ============================================================================
# INITIALIZATION
# ============================================================================
func _ready():
	print("[LOCMGR] Location Manager initialized")

# ============================================================================
# TRAVEL SYSTEM
# ============================================================================
func travel_to(destination: String) -> Dictionary:
	"""
	Attempt to travel to a destination
	Returns result dict with success, cost, and any messages
	"""
	if not LOCATIONS.has(destination):
		return {"success": false, "message": "Unknown destination."}
	
	if destination == current_location:
		return {"success": false, "message": "Already here."}
	
	# Calculate travel cost
	var cost = calculate_travel_cost(current_location, destination)
	
	# Check if enough time
	if GameEngine and GameEngine.time_left < cost:
		emit_signal("travel_blocked", "Insufficient time.")
		return {
			"success": false, 
			"message": "Not enough time remaining.",
			"cost": cost,
			"time_available": GameEngine.time_left
		}
	
	# Spend time
	if GameEngine:
		GameEngine.spend_time("walk_corridor", cost)
	
	var from_location = current_location
	current_location = destination
	visited_this_cycle.append(destination)
	
	emit_signal("location_changed", from_location, destination)
	emit_signal("travel_started", from_location, destination, cost)
	
	return {
		"success": true,
		"from": from_location,
		"to": destination,
		"cost": cost,
		"message": "Arrived at " + LOCATIONS[destination]["name"] + "."
	}

func calculate_travel_cost(from: String, to: String) -> int:
	"""Calculate the time cost to travel between locations"""
	if not LOCATIONS.has(from) or not LOCATIONS.has(to):
		return 999  # Invalid
	
	var base_cost = LOCATIONS[to]["travel_cost_from"].get(from, 20)
	
	# Add obstacle costs
	var obstacle_cost = 0
	for obstacle in _corridor_obstacles:
		if obstacle["blocks_route"].has(from) or obstacle["blocks_route"].has(to):
			obstacle_cost += obstacle["cost"]
	
	return base_cost + obstacle_cost

# ============================================================================
# OBSTACLE SYSTEM - Makes travel progressively worse
# ============================================================================
func add_corridor_obstacle(obstacle_data: Dictionary):
	"""Add an obstacle that increases travel time"""
	_corridor_obstacles.append(obstacle_data)
	print("[LOCMGR] Obstacle added: ", obstacle_data.get("name", "Unknown"))

func maybe_add_obstacle():
	"""
	Possibly add an obstacle based on game progress
	Called each cycle
	"""
	var cycle = GameEngine.cycle if GameEngine else 1
	
	# First obstacle at cycle 3
	if cycle >= 3 and _corridor_obstacles.size() == 0:
		add_corridor_obstacle({
			"name": "Construction",
			"blocks_route": ["home", "university"],
			"cost": 3
		})
	
	# Second desk appears at cycle 5 (seems helpful, isn't)
	if cycle >= 5 and not _second_desk_added:
		_second_desk_added = true
		# This is handled in location scenes
	
	# More obstacles as cycles progress
	if cycle >= 7 and _corridor_obstacles.size() < 2:
		add_corridor_obstacle({
			"name": "Queue",
			"blocks_route": ["processing", "archive"],
			"cost": 4
		})

func get_obstacle_cost() -> int:
	"""Get total obstacle cost"""
	var total = 0
	for obs in _corridor_obstacles:
		total += obs["cost"]
	return total

# ============================================================================
# LOCATION QUERIES
# ============================================================================
func get_location_data(location_id: String) -> Dictionary:
	"""Get data for a location"""
	return LOCATIONS.get(location_id, {})

func get_interaction_points(location_id: String) -> Array:
	"""Get interaction points for a location"""
	var loc = LOCATIONS.get(location_id, {})
	return loc.get("interaction_points", [])

func get_current_interactions() -> Array:
	"""Get interaction points for current location"""
	return get_interaction_points(current_location)

func location_has_desk(location_id: String) -> bool:
	"""Check if location has a desk for document examination"""
	var loc = LOCATIONS.get(location_id, {})
	return loc.get("has_desk", false)

func get_viewable_documents(location_id: String) -> Array:
	"""Get document types that can be viewed at this location"""
	var loc = LOCATIONS.get(location_id, {})
	return loc.get("documents_viewable", [])

# ============================================================================
# CYCLE MANAGEMENT
# ============================================================================
func start_cycle():
	"""Reset for new cycle"""
	current_location = "home"
	visited_this_cycle.clear()
	
	# Maybe add obstacles
	maybe_add_obstacle()

func get_visit_count(location_id: String) -> int:
	"""Get number of times visited this cycle"""
	var count = 0
	for loc in visited_this_cycle:
		if loc == location_id:
			count += 1
	return count

# ============================================================================
# INTERACTION HANDLING
# ============================================================================
func interact_with(point_id: String) -> Dictionary:
	"""
	Interact with a point in the current location
	Returns action data
	"""
	var interactions = get_current_interactions()
	
	for point in interactions:
		if point["id"] == point_id:
			emit_signal("interaction_available", point)
			return point
	
	return {}

func can_interact_with(point_id: String) -> bool:
	"""Check if interaction is available"""
	var interactions = get_current_interactions()
	for point in interactions:
		if point["id"] == point_id:
			return true
	return false

# ============================================================================
# ROOM AVAILABILITY - Some rooms improve then plateau
# ============================================================================
var _allocation_improved: bool = false

func check_allocation_improvement():
	"""
	Allocation room slightly improves after first successful academic year
	This gives false hope
	"""
	# This would be triggered by academic success
	pass

func is_allocation_improved() -> bool:
	return _allocation_improved

func improve_allocation():
	"""Trigger the allocation improvement (false hope)"""
	_allocation_improved = true
	print("[LOCMGR] Allocation room improved (cosmetic only)")
