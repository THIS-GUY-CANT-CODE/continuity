# GameEngine.gd - Core system that runs the inevitable collapse
# Autoloaded as singleton, accessible everywhere as GameEngine
extends Node

# ============================================
# SIGNALS - Other nodes listen to these
# ============================================
signal cycle_started
signal time_changed(time_left: int)
signal cycle_ended
signal document_received(doc: Dictionary)
signal location_changed(location_name: String)
signal removal_triggered(reason: String)

# ============================================
# VISIBLE STATE - Player can infer these
# ============================================
var cycle: int = 1                    # Current month
var time_left: int = 100              # Steps remaining today
var time_max: int = 100               # Steps per cycle
var current_location: String = "home" # Where player is

# Document storage
var mailbox: Array[Dictionary] = []   # Unread letters at home
var folder: Array[Dictionary] = []    # Carried documents (max 4 sleeves)
var desk_documents: Array[Dictionary] = [] # Currently on desk

# Status flags (player thinks these matter)
var enrollment_active: bool = true
var work_permit_valid: bool = false
var address_confirmed: bool = false

# ============================================
# HIDDEN STATE - Player never sees these
# ============================================
var _drift: float = 0.0               # Accumulated instability
var _exposure: float = 0.0            # How much system noticed you
var _reference_count: int = 0         # Total references created
var _correction_count: int = 0        # Times player "fixed" things
var _deferral_count: int = 0          # Times player delayed action
var _document_ages: Dictionary = {}   # doc_id -> cycles unreferenced
var _locked: bool = false             # Point of no return (silent)
var _lock_cycle: int = -1             # When lock occurred
var _backlog_pressure: float = 0.0    # Unread mail weight

# Thresholds (never revealed)
const DRIFT_LOCK_THRESHOLD: float = 1.0
const EXPOSURE_PENALTY: float = 0.08
const REFERENCE_COST: float = 0.04
const CORRECTION_COST: float = 0.12
const UNREFERENCED_AGING: float = 0.15
const DEFERRAL_SUSPICION: float = 0.06

# ============================================
# INITIALIZATION
# ============================================
func _ready() -> void:
	print("[ENGINE] Continuity system initialized")
	_generate_initial_documents()

func _generate_initial_documents() -> void:
	# Starting mail - seems routine
	add_to_mailbox({
		"id": "doc_001",
		"type": "enrollment_confirmation",
		"title": "Enrollment Status",
		"fields": {
			"name": "Your registered name",
			"student_id": "STU-2847-X",
			"status": "ACTIVE",
			"valid_until": "End of academic period"
		},
		"requires_action": false,
		"foldable": true,
		"size": 1
	})
	
	add_to_mailbox({
		"id": "doc_002", 
		"type": "address_verification",
		"title": "Address Confirmation Required",
		"fields": {
			"current_address": "14 Northfield Lane, Unit 3B",
			"format_a": "14 Northfield Ln, 3B",
			"format_b": "Northfield Lane 14/3B",
			"format_c": "Unit 3B, 14 Northfield Lane"
		},
		"requires_action": true,
		"action_type": "confirm_format",
		"foldable": false,
		"size": 2
	})

# ============================================
# CYCLE SYSTEM (Day = Cycle = Month)
# ============================================
func start_cycle() -> void:
	time_left = time_max
	_age_all_documents()
	_calculate_backlog_pressure()
	_maybe_generate_mail()
	emit_signal("cycle_started")
	print("[ENGINE] Cycle %d started. Drift: %.2f | Locked: %s" % [cycle, _drift, _locked])

func spend_time(cost: int) -> bool:
	if time_left < cost:
		return false
	time_left -= cost
	emit_signal("time_changed", time_left)
	if time_left <= 0:
		end_cycle()
	return true

func end_cycle() -> void:
	cycle += 1
	_process_end_of_cycle()
	emit_signal("cycle_ended")
	
	# Check for removal (only after lock, with delay)
	if _locked and cycle >= _lock_cycle + 2:
		_trigger_removal()

func _process_end_of_cycle() -> void:
	# Drift accumulates from multiple sources
	_drift += _reference_count * REFERENCE_COST
	_drift += _correction_count * CORRECTION_COST
	_drift += _deferral_count * DEFERRAL_SUSPICION
	_drift += _backlog_pressure * 0.1
	
	# Check for silent lock
	if _drift >= DRIFT_LOCK_THRESHOLD and not _locked:
		_locked = true
		_lock_cycle = cycle
		print("[ENGINE] === LOCK TRIGGERED === Cycle %d" % cycle)
	
	# Reset cycle-specific counters
	_deferral_count = 0

# ============================================
# LOCATION & MOVEMENT
# ============================================
# Time costs to move between locations
var _travel_costs: Dictionary = {
	"home": {"processing": 15, "archive": 18, "university": 25},
	"processing": {"home": 15, "archive": 5, "university": 20},
	"archive": {"home": 18, "processing": 5, "university": 22},
	"university": {"home": 25, "processing": 20, "archive": 22}
}

func travel_to(destination: String) -> bool:
	if destination == current_location:
		return true
	
	var cost = _travel_costs.get(current_location, {}).get(destination, 30)
	if not spend_time(cost):
		return false
	
	current_location = destination
	emit_signal("location_changed", destination)
	return true

# ============================================
# DOCUMENT SYSTEM
# ============================================
func add_to_mailbox(doc: Dictionary) -> void:
	if not doc.has("id"):
		doc["id"] = "doc_%d" % randi()
	doc["received_cycle"] = cycle
	doc["referenced"] = false
	mailbox.append(doc)
	_document_ages[doc["id"]] = 0
	emit_signal("document_received", doc)

func pickup_from_mailbox(doc_id: String) -> bool:
	for i in range(mailbox.size()):
		if mailbox[i].get("id") == doc_id:
			var doc = mailbox[i]
			# Check folder capacity
			var current_size = 0
			for f in folder:
				current_size += f.get("size", 1)
			if current_size + doc.get("size", 1) > 4:
				return false  # Folder full
			
			folder.append(doc)
			mailbox.remove_at(i)
			_reference_document(doc_id)
			return true
	return false

func place_on_desk(doc_id: String) -> bool:
	# From folder to desk for cross-reference
	for i in range(folder.size()):
		if folder[i].get("id") == doc_id:
			if desk_documents.size() >= 3:  # Max 3 on desk
				return false
			desk_documents.append(folder[i])
			folder.remove_at(i)
			_reference_document(doc_id)
			spend_time(2)  # Small time cost
			return true
	return false

func return_to_folder(doc_id: String) -> bool:
	for i in range(desk_documents.size()):
		if desk_documents[i].get("id") == doc_id:
			folder.append(desk_documents[i])
			desk_documents.remove_at(i)
			return true
	return false

func _reference_document(doc_id: String) -> void:
	# Referencing resets age but increases exposure
	_document_ages[doc_id] = 0
	_reference_count += 1
	_exposure += EXPOSURE_PENALTY
	
	# Mark as referenced
	for doc in mailbox + folder + desk_documents:
		if doc.get("id") == doc_id:
			doc["referenced"] = true
			break

func _age_all_documents() -> void:
	for doc_id in _document_ages.keys():
		_document_ages[doc_id] += 1
		# Unreferenced documents add to drift
		if _document_ages[doc_id] > 2:
			_drift += UNREFERENCED_AGING

# ============================================
# PLAYER ACTIONS (The 8 Verbs)
# ============================================
func action_confirm(doc_id: String, choice: String) -> Dictionary:
	# Confirm a format/value - always creates inconsistency later
	spend_time(5)
	_reference_document(doc_id)
	
	# Store the choice (will be wrong later)
	var result = {
		"success": true,
		"message": "Confirmed.",
		"hidden_effect": "inconsistency_seeded"
	}
	
	# Corrections feel good but cost drift
	_correction_count += 1
	return result

func action_defer(doc_id: String) -> Dictionary:
	# Put off dealing with something
	spend_time(1)
	_deferral_count += 1
	
	return {
		"success": true,
		"message": "Deferred to next cycle."
	}

func action_appeal(doc_id: String, reason: String) -> Dictionary:
	# Appeal never actually fixes anything
	spend_time(15)
	_reference_document(doc_id)
	_correction_count += 2  # Appeals cost more
	
	return {
		"success": true,
		"message": "Appeal submitted. Allow processing time.",
		"hidden_effect": "appeal_logged_but_ignored"
	}

func action_submit(doc_id: String, location: String) -> bool:
	# Submit document at a location
	if current_location != location:
		return false
	spend_time(10)
	_reference_document(doc_id)
	
	# Remove from wherever it is
	for arr in [folder, desk_documents]:
		for i in range(arr.size()):
			if arr[i].get("id") == doc_id:
				arr.remove_at(i)
				return true
	return false

# ============================================
# MAIL GENERATION (Escalating complexity)
# ============================================
func _maybe_generate_mail() -> void:
	# More mail as cycles progress
	var mail_chance = 0.3 + (cycle * 0.1)
	if randf() < mail_chance:
		_generate_routine_mail()
	
	# After certain cycles, problems appear
	if cycle >= 3 and randf() < 0.4:
		_generate_problem_mail()

func _generate_routine_mail() -> void:
	var templates = [
		{
			"type": "status_reminder",
			"title": "Periodic Status Notice",
			"requires_action": false,
			"size": 1
		},
		{
			"type": "schedule_update",
			"title": "Schedule Information",
			"requires_action": false,
			"size": 1
		}
	]
	var template = templates[randi() % templates.size()]
	template["id"] = "doc_%d" % randi()
	template["foldable"] = true
	add_to_mailbox(template)

func _generate_problem_mail() -> void:
	# These create the inconsistencies
	var problems = [
		{
			"type": "name_discrepancy",
			"title": "Name Verification Required",
			"fields": {"registered_name": "Your name (misspelled slightly)"},
			"requires_action": true,
			"action_type": "confirm_or_appeal",
			"size": 2
		},
		{
			"type": "date_mismatch",
			"title": "Date Inconsistency Notice", 
			"fields": {"date_on_file": "Incorrect date"},
			"requires_action": true,
			"action_type": "confirm_format",
			"size": 1
		}
	]
	var problem = problems[randi() % problems.size()].duplicate(true)
	problem["id"] = "doc_%d" % randi()
	problem["foldable"] = false
	add_to_mailbox(problem)

func _calculate_backlog_pressure() -> void:
	_backlog_pressure = mailbox.size() * 0.15

# ============================================
# THE END
# ============================================
func _trigger_removal() -> void:
	# Final message references something mundane
	var reasons = [
		"Insufficient continuity across records.",
		"Status reassertion not completed.",
		"Processing period concluded.",
		"No recent context available."
	]
	var reason = reasons[randi() % reasons.size()]
	emit_signal("removal_triggered", reason)

# ============================================
# DEBUG / STATE ACCESS
# ============================================
func get_debug_state() -> Dictionary:
	return {
		"cycle": cycle,
		"drift": _drift,
		"exposure": _exposure,
		"locked": _locked,
		"lock_cycle": _lock_cycle,
		"references": _reference_count,
		"corrections": _correction_count
	}

func is_game_over() -> bool:
	return _locked and cycle >= _lock_cycle + 2
