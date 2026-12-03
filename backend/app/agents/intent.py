"""Intent classifier using deterministic rules first, and Groq LLM when judgement is needed."""

import re
from app.core.config import get_settings
from app.schemas.workflow_state import IntentType

_RULE_PATTERNS: list[tuple[IntentType, re.Pattern[str]]] = [
    ("offer_enquiry", re.compile(r"\b(offer|discount|promo|promotion|campaign|deal)\b", re.I)),
    ("invoice_request", re.compile(r"\b(invoice|bill|gst|receipt|payment\s+status)\b", re.I)),
    ("site_visit_request", re.compile(r"\b(site\s*visit|measurement\s+visit|appointment|visit\s+my)\b", re.I)),
    ("existing_project_status", re.compile(r"\b(project\s+status|order\s+status|installation\s+status|track\s+my)\b", re.I)),
    ("quotation_request", re.compile(r"\b(quote|quotation|estimate|cost|price\s+for)\b", re.I)),
    ("complaint", re.compile(r"\b(complaint|damaged|broken|unhappy|issue\s+with|delay)\b", re.I)),
    ("after_sales_support", re.compile(r"\b(warranty|repair|after[\s-]?sales|maintenance|hinge)\b", re.I)),
    ("custom_furniture_request", re.compile(r"\b(custom\s+furniture|custom\s+sofa|custom\s+bed|custom\s+table|made\s+to\s+order)\b", re.I)),
    ("furniture_enquiry", re.compile(r"\b(sofa|bed|table|dining|chair|wardrobe|furniture)\b", re.I)),
    ("interior_design_enquiry", re.compile(r"\b(living\s+room|bedroom|modular\s+kitchen|kitchen|interior|commercial|office\s+design)\b", re.I)),
    ("product_information", re.compile(r"\b(material|finish|catalogue|catalog|wood|laminate|acrylic)\b", re.I)),
    ("general_enquiry", re.compile(r"^(hi|hello|hey|good\s+(morning|afternoon|evening)|who\s+are\s+you)\b", re.I)),
]


def classify_intent(message: str, use_llm: bool = False) -> IntentType:
    """Classify customer message into one of the 13 supported business intents."""
    text = message.strip()
    for intent, pattern in _RULE_PATTERNS:
        if pattern.search(text):
            return intent

    if use_llm:
        settings = get_settings()
        api_key = settings.llm_api_key or settings.groq_api_key
        if api_key and not api_key.startswith("PLACEHOLDER"):
            try:
                from langchain_core.messages import HumanMessage, SystemMessage
                from langchain_groq import ChatGroq

                llm = ChatGroq(
                    model=settings.llm_model,
                    api_key=api_key,
                    temperature=0,
                    max_tokens=30,
                )
                valid_intents = [
                    "general_enquiry", "interior_design_enquiry", "furniture_enquiry",
                    "custom_furniture_request", "product_information", "quotation_request",
                    "existing_project_status", "site_visit_request", "complaint",
                    "after_sales_support", "offer_enquiry", "invoice_request", "other",
                ]
                res = llm.invoke([
                    SystemMessage(
                        content=(
                            "Classify the customer message into exactly one of: "
                            + ", ".join(valid_intents)
                            + ". Reply with the label only."
                        )
                    ),
                    HumanMessage(content=text),
                ])
                candidate = str(res.content).strip().lower()
                if candidate in valid_intents:
                    return candidate  # type: ignore[return-value]
            except Exception:
                pass

    return "other"
