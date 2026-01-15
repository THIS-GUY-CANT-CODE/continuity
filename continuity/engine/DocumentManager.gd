# res://engine/DocumentManager.gd
# CONTINUITY - Document Management System
# Handles document types, field definitions, and inconsistency tracking
extends Node

# ============================================================================
# SIGNALS
# ============================================================================
signal inconsistency_detected(field, values)
signal document_created(doc)
signal document_modified(doc_id, field, old_value, new_value)

# ============================================================================
# DOCUMENT TEMPLATES
# ============================================================================
const DOCUMENT_TYPES: Dictionary = {
	"enrollment_permit": {
		"title": "Enrollment Permit",
		"location_bound": "university",
		"fields": ["name", "enrollment_id", "valid_from", "valid_until", "status"],
		"core_fields": ["name", "enrollment_id", "status"],  # Must be visible
		"edge_fields": ["valid_from", "valid_until"],         # Can be hidden
		"can_fold": false,
		"size": 2  # Folder slots needed
	},
	"work_allocation": {
		"title": "Work Allocation",
		"location_bound": "allocation",
		"fields": ["name", "allocation_id", "hours", "rate", "status"],
		"core_fields": ["name", "allocation_id", "status"],
		"edge_fields": ["hours", "rate"],
		"can_fold": true,
		"size": 1
	},
	"residence_registration": {
		"title": "Residence Registration",
		"location_bound": "home",
		"fields": ["name", "address", "unit", "block", "registered_date"],
		"core_fields": ["name", "address"],
		"edge_fields": ["unit", "block", "registered_date"],
		"can_fold": false,
		"size": 2
	},
	"status_notice": {
		"title": "Status Notice",
		"location_bound": null,  # Can exist anywhere
		"fields": ["reference", "date", "status", "notes"],
		"core_fields": ["reference", "status"],
		"edge_fields": ["date", "notes"],
		"can_fold": true,
		"size": 1
	},
	"verification_request": {
		"title": "Verification Request",
		"location_bound": null,
		"fields": ["reference", "field_name", "current_value", "deadline"],
		"core_fields": ["field_name", "current_value"],
		"edge_fields": ["reference", "deadline"],
		"can_fold": true,
		"size": 1
	},
	"appeal_form": {
		"title": "Appeal Form",
		"location_bound": "processing",
		"fields": ["appeal_id", "original_reference", "disputed_field", "requested_value"],
		"core_fields": ["appeal_id", "disputed_field", "requested_value"],
		"edge_fields": ["original_reference"],
		"can_fold": false,
		"size": 2
	},
	"stamping_card": {
		"title": "Attendance Record",
		"location_bound": null,
		"fields": ["card_id", "stamps"],
		"core_fields": ["card_id", "stamps"],
		"edge_fields": [],
		"can_fold": false,
		"size": 1,
		"special": "requires_stamp_each_visit"
	}
}

# ============================================================================
# FIELD VALUE GENERATORS - Creates "slightly wrong" data
# ============================================================================
const NAME_VARIANTS: Array = [
	"RESIDENT",
	"RESIDNT",
	"RESDIENT",
	"RESIDENTT",
	"RESIDENT.",
	"resident",
	"Resident"
]

const ADDRESS_FORMATS: Array = [
	"UNIT 47, BLOCK C",
	"UNIT 47 BLOCK C",
	"47-C, BLOCK",
	"BLOCK C UNIT 47",
	"BLOCK C, UNIT 47",
	"Unit 47, Block C",
	"47/C"
]

const DATE_FORMATS: Array = [
	"CYCLE %d",
	"C.%d",
	"PERIOD %d",
	"%d",
	"CYC-%d"
]

# ============================================================================
# STATE
# ============================================================================
var _canonical_values: Dictionary = {}  # The "true" values (also shifting)
var _field_history: Dictionary = {}     # All values seen per field
var _known_inconsistencies: Array = []

# ============================================================================
# INITIALIZATION
# ============================================================================
func _ready():
	_initialize_canonical_values()
	print("[DOCMGR] Document Manager initialized")

func _initialize_canonical_values():
	"""Set initial 'correct' values - but these will drift"""
	_canonical_values = {
		"name": "RESIDENT",
		"address": "UNIT 47, BLOCK C",
		"unit": "47",
		"block": "C",
		"enrollment_id": "ENR-2024-0001",
		"allocation_id": "ALC-2024-0001"
	}

# ============================================================================
# DOCUMENT CREATION
# ============================================================================
func create_document(type: String, overrides: Dictionary = {}) -> Dictionary:
	"""Create a new document of specified type"""
	if not DOCUMENT_TYPES.has(type):
		push_error("Unknown document type: " + type)
		return {}
	
	var template = DOCUMENT_TYPES[type]
	var doc = {
		"id": _generate_id(type),
		"type": type,
		"title": template["title"],
		"location_bound": template["location_bound"],
		"can_fold": template["can_fold"],
		"size": template["size"],
		"core_fields": template["core_fields"],
		"edge_fields": template["edge_fields"],
		"fields": {},
		"created_cycle": GameEngine.cycle if GameEngine else 1,
		"folded": false
	}
	
	# Generate field values
	for field in template["fields"]:
		if overrides.has(field):
			doc["fields"][field] = overrides[field]
		else:
			doc["fields"][field] = _generate_field_value(field)
	
	# Track field values for inconsistency
	_track_field_values(doc)
	
	emit_signal("document_created", doc)
	return doc

func _generate_id(type: String) -> String:
	"""Generate unique document ID"""
	var prefix = type.substr(0, 3).to_upper()
	var cycle = GameEngine.cycle if GameEngine else 1
	return "%s-%d-%d" % [prefix, cycle, randi() % 10000]

func _generate_field_value(field: String) -> String:
	"""Generate a field value - may be slightly wrong"""
	match field:
		"name":
			# 30% chance of variant
			if randf() < 0.3:
				return NAME_VARIANTS[randi() % NAME_VARIANTS.size()]
			return _canonical_values.get("name", "RESIDENT")
		"address":
			# 40% chance of different format
			if randf() < 0.4:
				return ADDRESS_FORMATS[randi() % ADDRESS_FORMATS.size()]
			return _canonical_values.get("address", "UNIT 47, BLOCK C")
		"unit":
			return _canonical_values.get("unit", "47")
		"block":
			return _canonical_values.get("block", "C")
		"enrollment_id", "allocation_id":
			return _canonical_values.get(field, "ID-0000")
		"valid_from", "registered_date", "date":
			var cycle = GameEngine.cycle if GameEngine else 1
			var format = DATE_FORMATS[randi() % DATE_FORMATS.size()]
			return format % cycle
		"valid_until", "deadline":
			var cycle = GameEngine.cycle if GameEngine else 1
			var format = DATE_FORMATS[randi() % DATE_FORMATS.size()]
			return format % (cycle + 1 + randi() % 3)
		"status":
			return ["ACTIVE", "PENDING", "REVIEW", "PROCESSING"][randi() % 4]
		"reference":
			var cycle = GameEngine.cycle if GameEngine else 1
			return "REF-%d-%d" % [cycle, randi() % 1000]
		"stamps":
			return "0"  # Stamping card starts empty
		"hours":
			return str(10 + randi() % 20)
		"rate":
			return str(8 + randi() % 5)
		"notes":
			return ["", "See attached.", "Pending review.", "No action required."][randi() % 4]
		_:
			return "VALUE"

# ============================================================================
# INCONSISTENCY TRACKING
# ============================================================================
func _track_field_values(doc: Dictionary):
	"""Track field values to detect inconsistencies"""
	for field in doc["fields"].keys():
		var value = doc["fields"][field]
		
		if not _field_history.has(field):
			_field_history[field] = []
		
		if not value in _field_history[field]:
			_field_history[field].append(value)
			
			# Check for inconsistency
			if _field_history[field].size() > 1:
				var inconsistency = {
					"field": field,
					"values": _field_history[field].duplicate(),
					"detected_cycle": GameEngine.cycle if GameEngine else 1
				}
				if not _is_known_inconsistency(field):
					_known_inconsistencies.append(inconsistency)
					emit_signal("inconsistency_detected", field, _field_history[field])

func _is_known_inconsistency(field: String) -> bool:
	"""Check if we already know about this inconsistency"""
	for inc in _known_inconsistencies:
		if inc["field"] == field:
			return true
	return false

func get_inconsistencies() -> Array:
	"""Get all detected inconsistencies"""
	return _known_inconsistencies

func get_field_variants(field: String) -> Array:
	"""Get all seen variants of a field"""
	return _field_history.get(field, [])

# ============================================================================
# DOCUMENT VALIDATION
# ============================================================================
func validate_document(doc: Dictionary, against: Dictionary) -> Dictionary:
	"""
	Validate document fields against another document
	Returns dict with matches, mismatches, and missing fields
	"""
	var result = {
		"valid": true,
		"matches": [],
		"mismatches": [],
		"missing": []
	}
	
	var doc_fields = doc.get("fields", {})
	var against_fields = against.get("fields", {})
	
	for field in against_fields.keys():
		if not doc_fields.has(field):
			result["missing"].append(field)
			result["valid"] = false
		elif doc_fields[field] != against_fields[field]:
			result["mismatches"].append({
				"field": field,
				"doc_value": doc_fields[field],
				"expected": against_fields[field]
			})
			result["valid"] = false
		else:
			result["matches"].append(field)
	
	return result

# ============================================================================
# DOCUMENT MODIFICATIONS
# ============================================================================
func attempt_correction(doc: Dictionary, field: String, new_value: String) -> Dictionary:
	"""
	Attempt to correct a field value
	Returns result - correction may or may not stick
	"""
	var old_value = doc["fields"].get(field, "")
	
	# Corrections often don't work or create new issues
	var outcomes = [
		{"success": true, "message": "Correction noted."},
		{"success": false, "message": "Unable to process correction."},
		{"success": true, "message": "Adjustment recorded.", "side_effect": "creates_reference"},
		{"success": false, "message": "Correction pending review."}
	]
	
	var outcome = outcomes[randi() % outcomes.size()]
	
	if outcome["success"]:
		doc["fields"][field] = new_value
		emit_signal("document_modified", doc["id"], field, old_value, new_value)
	
	return outcome

func fold_document(doc: Dictionary) -> bool:
	"""Attempt to fold a document for easier carrying"""
	if not doc.get("can_fold", false):
		return false
	
	if doc.get("folded", false):
		return true  # Already folded
	
	doc["folded"] = true
	
	# Folding some documents causes issues later
	if randf() < 0.2:
		# Mark as damaged
		doc["fold_damage"] = true
	
	return true

# ============================================================================
# LOCATION-BOUND DOCUMENTS
# ============================================================================
func get_location_documents(location: String) -> Array:
	"""Get documents that are bound to a specific location"""
	var docs = []
	for type in DOCUMENT_TYPES.keys():
		if DOCUMENT_TYPES[type]["location_bound"] == location:
			docs.append(type)
	return docs

func is_viewable_at_location(doc: Dictionary, location: String) -> bool:
	"""Check if document can be viewed at current location"""
	var bound_location = doc.get("location_bound")
	
	# Documents with no binding can be viewed anywhere (if in folder)
	if bound_location == null:
		return true
	
	# Location-bound documents only viewable at their location
	return bound_location == location

# ============================================================================
# DESK MECHANICS
# ============================================================================
const MAX_DESK_DOCUMENTS: int = 4  # More than this, fields get hidden

func calculate_visible_fields(desk_documents: Array) -> Dictionary:
	"""
	Calculate which fields are visible when multiple documents on desk
	Returns dict of doc_id -> visible_fields array
	"""
	var visibility = {}
	
	for i in range(desk_documents.size()):
		var doc = desk_documents[i]
		var doc_id = doc.get("id", "")
		
		# All core fields visible
		var visible = doc.get("core_fields", []).duplicate()
		
		# Edge fields only visible if few documents
		if desk_documents.size() <= 2:
			visible.append_array(doc.get("edge_fields", []))
		elif desk_documents.size() <= MAX_DESK_DOCUMENTS:
			# Partial edge visibility based on position
			var edge_fields = doc.get("edge_fields", [])
			var visible_count = max(0, edge_fields.size() - (desk_documents.size() - 2))
			visible.append_array(edge_fields.slice(0, visible_count))
		# Else: only core fields visible
		
		visibility[doc_id] = visible
	
	return visibility

# ============================================================================
# STAMPING CARD
# ============================================================================
func create_stamping_card() -> Dictionary:
	"""Create the attendance/stamping card"""
	return create_document("stamping_card", {
		"card_id": "CARD-" + str(randi() % 10000),
		"stamps": "0"
	})

func stamp_card(card: Dictionary) -> bool:
	"""Add a stamp to the card"""
	if card.get("type") != "stamping_card":
		return false
	
	var current_stamps = int(card["fields"].get("stamps", "0"))
	card["fields"]["stamps"] = str(current_stamps + 1)
	return true

func check_stamp_requirement(card: Dictionary, required: int) -> bool:
	"""Check if card has enough stamps"""
	var stamps = int(card["fields"].get("stamps", "0"))
	return stamps >= required
