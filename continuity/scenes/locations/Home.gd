# res://scenes/locations/Home.gd
# CONTINUITY - Home Location
# The player's residence unit - mailbox, desk, bed
extends BaseLocation

# ============================================================================
# CONFIGURATION
# ============================================================================
func _init():
	location_id = "home"
	player_start_position = Vector2(640, 400)

# ============================================================================
# NODE REFERENCES
# ============================================================================
@onready var interaction_prompt = $UI/InteractionPrompt
@onready var mailbox_sprite = $Furniture/MailboxSprite

# ============================================================================
# STATE
# ============================================================================
var mailbox_has_items: bool = false

# ============================================================================
# INITIALIZATION
# ============================================================================
func _ready():
	super._ready()
	
	# Check mailbox state
	_update_mailbox_indicator()
	
	# Connect to engine signals
	GameEngine.document_received.connect(_on_document_received)

func _update_mailbox_indicator():
	"""Update mailbox visual based on contents"""
	mailbox_has_items = GameEngine.mailbox_items.size() > 0
	
	if mailbox_sprite:
		if mailbox_has_items:
			# Slightly different color when has mail
			mailbox_sprite.color = Color(0.5, 0.45, 0.35, 1)
		else:
			mailbox_sprite.color = Color(0.4, 0.38, 0.35, 1)

func _on_document_received(doc):
	"""Handle new document received"""
	_update_mailbox_indicator()

# ============================================================================
# INTERACTION PROMPTS
# ============================================================================
func _show_interaction_prompt(point_id: String):
	"""Show contextual interaction prompt"""
	if not interaction_prompt:
		return
	
	var prompt_text = "[E] "
	
	match point_id:
		"mailbox":
			var count = GameEngine.mailbox_items.size()
			if count > 0:
				prompt_text += "Check Mail (%d)" % count
			else:
				prompt_text += "Mailbox (empty)"
		"desk":
			prompt_text += "Use Desk"
		"bed":
			prompt_text += "Rest (end day)"
		"door":
			prompt_text += "Leave"
		_:
			prompt_text += "Interact"
	
	interaction_prompt.text = prompt_text
	interaction_prompt.visible = true

func _hide_interaction_prompt():
	"""Hide the interaction prompt"""
	if interaction_prompt:
		interaction_prompt.visible = false

# ============================================================================
# SPECIFIC INTERACTIONS
# ============================================================================
func _do_interaction(point_id: String):
	"""Handle home-specific interactions"""
	match point_id:
		"mailbox":
			_interact_mailbox()
		"desk":
			_interact_desk()
		"bed":
			_interact_bed()
		"door":
			emit_signal("exit_requested")
		_:
			super._do_interaction(point_id)

func _interact_mailbox():
	"""Open mailbox interaction"""
	var items = GameEngine.mailbox_items
	
	if items.is_empty():
		print("[HOME] Mailbox is empty")
		# TODO: Show brief message
		return
	
	print("[HOME] Mailbox contains %d items" % items.size())
	emit_signal("interaction_requested", "check_mail")

func _interact_desk():
	"""Open desk view for document examination"""
	print("[HOME] Opening desk")
	emit_signal("interaction_requested", "use_desk")

func _interact_bed():
	"""Rest - ends the current day/cycle"""
	print("[HOME] Resting - ending cycle")
	
	# Confirm before ending day
	# For now, just end it
	GameEngine.end_cycle()
