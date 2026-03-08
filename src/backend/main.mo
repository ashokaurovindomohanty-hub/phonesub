import AccessControl "authorization/access-control";
import MixinAuthorization "authorization/MixinAuthorization";
import OutCall "http-outcalls/outcall";
import Stripe "stripe/stripe";
import Map "mo:core/Map";
import List "mo:core/List";
import Time "mo:core/Time";
import Text "mo:core/Text";
import Blob "mo:core/Blob";
import Nat "mo:core/Nat";
import Runtime "mo:core/Runtime";
import Order "mo:core/Order";
import Array "mo:core/Array";
import Iter "mo:core/Iter";
import Principal "mo:core/Principal";

actor {
  // Authorization
  let accessControlState = AccessControl.initState();
  include MixinAuthorization(accessControlState);

  // User Profile
  public type UserProfile = {
    name : Text;
  };

  let userProfiles = Map.empty<Principal, UserProfile>();

  public query ({ caller }) func getCallerUserProfile() : async ?UserProfile {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access profiles");
    };
    userProfiles.get(caller);
  };

  public query ({ caller }) func getUserProfile(user : Principal) : async ?UserProfile {
    if (caller != user and not AccessControl.isAdmin(accessControlState, caller)) {
      Runtime.trap("Unauthorized: Can only view your own profile");
    };
    userProfiles.get(user);
  };

  public shared ({ caller }) func saveCallerUserProfile(profile : UserProfile) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can save profiles");
    };
    userProfiles.add(caller, profile);
  };

  // Persistent data
  let plans = Map.empty<Text, SubscriptionPlan>();
  let subscriptions = Map.empty<Principal, UserSubscription>();

  // Webhook secret for Stripe verification (in production, this should be set securely)
  stable var stripeWebhookSecret : ?Text = null;

  // Stripe configuration stored in a single "bucket"
  let stripeConfigStore = Map.empty<Text, Stripe.StripeConfiguration>();

  // Data models and types
  public type SubscriptionPlan = {
    name : Text;
    price_cents : Nat;
    features : [Text];
  };

  module SubscriptionPlan {
    public func compare(plan1 : SubscriptionPlan, plan2 : SubscriptionPlan) : Order.Order {
      switch (Text.compare(plan1.name, plan2.name)) {
        case (#equal) { Nat.compare(plan1.price_cents, plan2.price_cents) };
        case (order) { order };
      };
    };
  };

  public type SubscriptionStatus = {
    #active;
    #cancelled;
    #past_due;
  };

  module SubscriptionStatus {
    public func compare(status1 : SubscriptionStatus, status2 : SubscriptionStatus) : Order.Order {
      switch (status1, status2) {
        case (#active, #active) { #equal };
        case (#active, _) { #less };
        case (#cancelled, #active) { #greater };
        case (#cancelled, #cancelled) { #equal };
        case (#cancelled, #past_due) { #less };
        case (#past_due, #past_due) { #equal };
        case (#past_due, _) { #greater };
      };
    };
  };

  public type UserSubscription = {
    id : Blob;
    plan_name : Text;
    status : SubscriptionStatus;
    stripe_customer_id : Text;
    stripe_subscription_id : Text;
    start_date : Time.Time;
    end_date : ?Time.Time;
  };

  module UserSubscription {
    public func compare(sub1 : UserSubscription, sub2 : UserSubscription) : Order.Order {
      switch (Text.compare(sub1.plan_name, sub2.plan_name)) {
        case (#equal) { SubscriptionStatus.compare(sub1.status, sub2.status) };
        case (order) { order };
      };
    };

    public func compareByUserId(sub1 : UserSubscription, sub2 : UserSubscription) : Order.Order {
      Blob.compare(sub1.id, sub2.id);
    };
  };

  public shared ({ caller }) func setStripeWebhookSecret(secret : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    stripeWebhookSecret := ?secret;
  };

  public shared ({ caller }) func initialize() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };

    plans.add(
      "Free",
      {
        name = "Free";
        price_cents = 0;
        features = ["Basic access", "Limited features", "Community support"];
      },
    );

    plans.add(
      "Pro",
      {
        name = "Pro";
        price_cents = 999;
        features = ["All Free features", "Priority support", "Advanced features"];
      },
    );

    plans.add(
      "Premium",
      {
        name = "Premium";
        price_cents = 1999;
        features = ["All Pro features", "Dedicated account manager", "Premium integrations"];
      },
    );
  };

  public query func getAvailablePlans() : async [SubscriptionPlan] {
    plans.values().toArray().sort();
  };

  public query ({ caller }) func getCurrentSubscription() : async ?UserSubscription {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can access subscription information");
    };
    subscriptions.get(caller);
  };

  public shared ({ caller }) func createOrUpdateSubscription(plan_name : Text, stripe_customer_id : Text, stripe_subscription_id : Text) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can create or update subscriptions");
    };

    let plan = plans.get(plan_name);
    if (plan == null) {
      Runtime.trap("Plan does not exist");
    };

    let subscription : UserSubscription = {
      id = caller.toBlob();
      plan_name;
      status = #active;
      stripe_customer_id;
      stripe_subscription_id;
      start_date = Time.now();
      end_date = null;
    };

    subscriptions.add(caller, subscription);
  };

  public shared ({ caller }) func cancelSubscription() : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #user))) {
      Runtime.trap("Unauthorized: Only users can cancel subscriptions");
    };

    let subscription = subscriptions.get(caller);
    switch (subscription) {
      case (null) { Runtime.trap("Subscription does not exist") };
      case (?sub) {
        let updated_subscription : UserSubscription = {
          id = sub.id;
          plan_name = sub.plan_name;
          status = #cancelled;
          stripe_customer_id = sub.stripe_customer_id;
          stripe_subscription_id = sub.stripe_subscription_id;
          start_date = sub.start_date;
          end_date = ?Time.now();
        };
        subscriptions.add(caller, updated_subscription);
      };
    };
  };

  public query ({ caller }) func getAllSubscribers() : async [UserSubscription] {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can access this function");
    };
    subscriptions.values().toArray().sort();
  };

  public shared ({ caller }) func updateSubscriptionStatus(user : Blob, status : SubscriptionStatus, end_date : ?Time.Time) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can update subscription status via webhooks");
    };

    let subscription = subscriptions.get(user.fromBlob());
    switch (subscription) {
      case (null) { Runtime.trap("Subscription does not exist") };
      case (?sub) {
        let updated_subscription : UserSubscription = {
          id = sub.id;
          plan_name = sub.plan_name;
          status;
          stripe_customer_id = sub.stripe_customer_id;
          stripe_subscription_id = sub.stripe_subscription_id;
          start_date = sub.start_date;
          end_date;
        };
        subscriptions.add(user.fromBlob(), updated_subscription);
      };
    };
  };

  // Returns true if Stripe configuration is set
  public query ({ caller }) func isStripeConfigured() : async Bool {
    stripeConfigStore.containsKey("singleton");
  };

  // Sets the Stripe configuration (admin only)
  public shared ({ caller }) func setStripeConfiguration(config : Stripe.StripeConfiguration) : async () {
    if (not (AccessControl.hasPermission(accessControlState, caller, #admin))) {
      Runtime.trap("Unauthorized: Only admins can perform this action");
    };
    stripeConfigStore.add("singleton", config);
  };

  // Helper function to retrieve Stripe configuration or trap
  func getStripeConfiguration() : Stripe.StripeConfiguration {
    switch (stripeConfigStore.get("singleton")) {
      case (null) { Runtime.trap("Stripe needs to be first configured") };
      case (?value) { value };
    };
  };

  // Queries the status of a Stripe session
  public func getStripeSessionStatus(sessionId : Text) : async Stripe.StripeSessionStatus {
    await Stripe.getSessionStatus(getStripeConfiguration(), sessionId, transform);
  };

  // Creates a Stripe checkout session for the user
  public shared ({ caller }) func createCheckoutSession(items : [Stripe.ShoppingItem], successUrl : Text, cancelUrl : Text) : async Text {
    await Stripe.createCheckoutSession(getStripeConfiguration(), caller, items, successUrl, cancelUrl, transform);
  };

  public query func transform(input : OutCall.TransformationInput) : async OutCall.TransformationOutput {
    OutCall.transform(input);
  };
};
