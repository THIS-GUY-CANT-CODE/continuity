# University.gd - The place of false hope
# Academic progress advances, grades improve, but none of it matters
extends Node2D

@onready var progress_label: Label = $Room/ProgressLabel
@onready var status_label: Label = $Room/StatusLabel
@onready var attend_btn: Button = $Room/LectureHall/AttendBtn
@onready var study_btn: Button = $Room/Library/StudyBtn

# Academic state (visible, encouraging)
var academic_progress: float = 0.0
var classes_attended: int = 0
var study_sessions: int = 0

func _ready() -> void:
	attend_btn.pressed.connect(_attend_class)
	study_btn.pressed.connect(_study)
	
	$Room/AdminOffice.gui_input.connect(_on_admin_clicked)
	
	_update_display()

func _update_display() -> void:
	progress_label.text = "Academic Progress: %d%%" % int(academic_progress)
	
	if GameEngine.enrollment_active:
		status_label.text = "Enrollment: ACTIVE"
		status_label.add_theme_color_override("font_color", Color(0.4, 0.6, 0.4))
	else:
		status_label.text = "Enrollment: SUSPENDED"
		status_label.add_theme_color_override("font_color", Color(0.6, 0.4, 0.4))

func _attend_class() -> void:
	if not GameEngine.spend_time(20):
		status_label.text = "Not enough time today."
		return
	
	classes_attended += 1
	academic_progress = min(100.0, academic_progress + 8.0)
	
	# Attending class feels productive
	var messages = [
		"Lecture attended. Notes taken.",
		"Class completed. Understanding improved.",
		"Session recorded. Progress updated."
	]
	status_label.text = messages[randi() % messages.size()]
	_update_display()
	
	# But it also creates a reference (quietly harmful)
	# The act of being a good student increases system exposure
	GameEngine._reference_count += 1
	GameEngine._exposure += 0.02

func _study() -> void:
	if not GameEngine.spend_time(15):
		status_label.text = "Not enough time today."
		return
	
	study_sessions += 1
	academic_progress = min(100.0, academic_progress + 5.0)
	
	status_label.text = "Study session complete."
	_update_display()

func _on_admin_clicked(event: InputEvent) -> void:
	if event is InputEventMouseButton and event.pressed:
		_show_admin_dialog()

func _show_admin_dialog() -> void:
	var dialog = AcceptDialog.new()
	dialog.title = "Administrative Office"
	
	var text = "Current Status:\n\n"
	text += "Student ID: STU-2847-X\n"
	text += "Enrollment: %s\n" % ("ACTIVE" if GameEngine.enrollment_active else "SUSPENDED")
	text += "Progress: %d%%\n" % int(academic_progress)
	text += "Classes: %d\n" % classes_attended
	text += "Study Sessions: %d\n\n" % study_sessions
	
	if academic_progress >= 100:
		text += "STATUS: YEAR COMPLETE - PASSED\n"
		text += "Grade: B+\n"
	else:
		text += "Continue attending classes to complete the year."
	
	dialog.dialog_text = text
	add_child(dialog)
	dialog.popup_centered()
	dialog.confirmed.connect(func(): dialog.queue_free())

func _process(_delta: float) -> void:
	# Check if enrollment was externally changed
	_update_display()
