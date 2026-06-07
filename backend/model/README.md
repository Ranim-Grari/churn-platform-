# Model Directory

Place your trained churn prediction model here as `churn_model.pkl`.

## Generating the model from your Jupyter Notebook

In your notebook, after training your model, add:

```python
import joblib
joblib.dump(model, 'churn_model.pkl')
print("Model saved!")
```

Then copy `churn_model.pkl` to this directory (`backend/model/churn_model.pkl`).

## Expected model interface

The model should accept a numpy array with these 10 features (in order):

1. Tenure
2. WarehouseToHome
3. HourSpendOnApp
4. OrderCount
5. DaySinceLastOrder
6. CashbackAmount
7. Complain
8. SatisfactionScore
9. OrderAmountHikeFromlastYear
10. CouponUsed

And expose `model.predict_proba(X)` returning probabilities for [not churned, churned].

## Demo mode

If no model file is found, the API runs in **demo mode** using a rule-based approximation.
This lets you test the full UI without a trained model.
